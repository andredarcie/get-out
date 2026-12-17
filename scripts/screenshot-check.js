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
                        visited: new Set(g.visited),
                        looted: new Set(g.looted),
                    });
                    next.press(dir);
                    if (next.page === 'world') q.push(next);
                }
            }
            return [...window.sectors.keys()];
        });
        assert.equal(ids.length, 20);
        for (const id of ids) {
            await p.evaluate((id) => {
                Object.assign(window.__game, window.sectors.get(id));
                window.advanceTime(700);
            }, id);
            await p.locator('#lcd-screen').screenshot({ path: dir + '/' + id + '.png' });
        }
        for (const [width, height] of [
            [320, 568],
            [390, 844],
            [844, 390],
            [768, 1024],
            [1366, 768],
        ]) {
            await p.setViewportSize({ width, height });
            await p.evaluate(() => {
                Object.assign(window.__game, window.sectors.get('C4'));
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
        console.log('OK: 20 reachable sectors and 5 screen sizes.');
    } finally {
        await browser.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
