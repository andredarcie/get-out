// Find routes with the real collision rules, then capture each accessible sector.
const fs = require('node:fs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const dir = 'test-artifacts/lcd';
fs.mkdirSync(dir, { recursive: true });
(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const p = await browser.newPage({ viewport: { width: 1100, height: 650 } });
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        await p.goto(process.argv[2] || 'http://localhost:1234');
        await p.waitForFunction(() => !!window.__game);
        await p.evaluate(() => document.fonts.ready);
        const ids = await p.evaluate(() => {
            const Game = window.__game.constructor;
            const q = [new Game()],
                seen = new Set();
            window.sectors = new Map();
            while (q.length) {
                const g = q.shift();
                const key = [g.location, g.row, g.col].join('/');
                if (seen.has(key)) continue;
                seen.add(key);
                if (!window.sectors.has(g.location)) window.sectors.set(g.location, g);
                for (const dir of ['n', 's', 'e', 'w']) {
                    const next = Object.assign(new Game(), g, {
                        log: [...g.log],
                        bag: [],
                        visited: new Set(g.visited),
                        explored: new Set(g.explored),
                        boards: new Map(),
                    });
                    next.board.enemies = [];
                    next.press(dir);
                    // Ignore random encounters when checking geometric connectivity.
                    next.page = 'world';
                    if (next.sanity > 0) q.push(next);
                }
            }
            return [...window.sectors.keys()];
        });
        assert.equal(ids.length, 54);
        for (const id of ids) {
            await p.evaluate((id) => {
                Object.assign(window.__game, window.sectors.get(id));
                window.advanceTime(700);
                const cells = document.querySelectorAll('[data-hit^=cell]');
                if (cells.length !== 77) throw new Error('Grade incompleta em ' + id);
                for (const cell of cells) {
                    const r = cell.getBoundingClientRect();
                    if (document.elementFromPoint(r.x + r.width/2, r.y + r.height/2) !== cell)
                        throw new Error('Casa encoberta em ' + id + ' / ' + cell.dataset.hit);
                }
            }, id);
            await p.locator('#lcd-screen').screenshot({ path: dir + '/' + id + '.png' });
        }
        await p.evaluate(() => {
            const game = window.__game;
            for (const [id, state] of window.sectors) {
                Object.assign(game, state, { page: 'event', cursor: 0 });
                window.advanceTime(0);
                const text = document.querySelectorAll('#electrodes text');
                const screen = document.querySelector('#lcd-screen').getBoundingClientRect();
                for (const label of text) {
                    const r = label.getBoundingClientRect();
                    if (r.right > screen.right || r.left < screen.left || r.bottom > screen.bottom)
                        throw new Error(id + ' / ' + label.textContent);
                }
                if (!document.querySelector('#electrodes svg use[href="#print"]'))
                    throw new Error('Local sem ilustração em ' + id);
            }
            Object.assign(game, window.sectors.get('E6'), {
                visited: new Set([...window.sectors.values()].slice(0, 12).map(s => s.sector.id)),
            });
            window.advanceTime(0);
        });
        await p.locator('#terrain.night').waitFor({ timeout: 3000 });
        await p.locator('#lcd-screen').screenshot({ path: dir + '/night.png' });
        for (const [width, height] of [
            [320, 568],
            [390, 844],
            [844, 390],
            [768, 1024],
            [1366, 768],
        ]) {
            await p.setViewportSize({ width, height });
            await p.evaluate(() => {
                Object.assign(window.__game, window.sectors.get('E6'));
                window.advanceTime(700);
                for (const el of document.querySelectorAll('button')) {
                    const { x, y, width: w, height: h } = el.getBoundingClientRect();
                    if (!el.contains(document.elementFromPoint(x + w / 2, y + h / 2)))
                        throw new Error('Control covered: ' + el.dataset.key);
                }
            });
            await p.screenshot({ path: dir + '/screen-' + width + '.png' });
        }
        assert.deepEqual(errors, []);
        console.log('OK: 54 reachable sectors and 5 screen sizes.');
    } finally {
        await browser.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
