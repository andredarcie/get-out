// Exercise both readings of every encounter against the actual game bundled by Parcel.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
        await page.goto(process.argv[2] || 'http://localhost:1234');
        await page.waitForFunction(() => !!window.__game);
        const summary = await page.evaluate(() => {
            const game = window.__game;
            const Game = game.constructor;
            const check = (ok, why) => { if (!ok) throw Error(game.location + ' / ' + why); };
            const sites = new Set(), items = new Set(), people = new Set();
            const reset = sector => Object.assign(game, new Game(), { sector });
            const sectors = new Map([[game.location, game.sector]]);
            // Discover adjacent sectors from free edges without depending on internal sector IDs.
            for (const sector of sectors.values()) {
                for (const [dir, col, row] of [['n',0,0], ['w',0,0], ['e',10,0], ['s',0,6]]) {
                    reset(sector);
                    Object.assign(game, { col, row });
                    game.press(dir);
                    sectors.set(game.location, game.sector);
                }
            }
            for (const sector of sectors.values()) {
                reset(sector);
                check(!('enemies' in game.board), 'unexpected enemies');
                const points = [...game.loot];
                if (game.board.npc) points.push(game.board.npc);
                if (sector.kind !== 'border') points.push(game.board.site);
                for (const point of points) {
                    const deltas = [];
                    for (let index = 0; index < 2; index++) {
                        reset(sector);
                        Object.assign(game, { col: point.col, row: point.row });
                        check(!game.objects.some(o => o.col === point.col && o.row === point.row), 'blocked interaction');
                        game.press('a');
                        const { name, prompt, choices } = game.scene;
                        check(prompt && choices.length === 2, 'missing scene');
                        if (game.npc) people.add(name);
                        else if (game.object) items.add(name);
                        else sites.add(prompt);
                        game.press('b');
                        check(game.sanity === 65 && !game.bag.length && !game.explored.size, 'cancel');
                        game.press('a');
                        if (index) game.press('s');
                        game.press('a');
                        const delta = game.sanity - 65;
                        check(delta === choices[index].delta && game.response === choices[index].text, name);
                        deltas.push(delta);
                        game.press('a');
                        game.press('a');
                        check(game.sanity === 65 + delta, 'repeated effect ' + name);
                    }
                    check(deltas[0] * deltas[1] < 0, 'both emotional directions');
                }
            }
            reset(sectors.get('E1'));
            Object.assign(game, game.board.site, { sanity: 40 });
            game.press('a');
            game.press('a');
            check(game.victory, 'threshold');
            game.press('a');
            for (const key of ['n', 'n', 'n', 'a', 'a']) game.press(key);
            check(game.sanity === 59, 'station doubt');
            // Walk west and east on a clear edge. Returning never costs sanity.
            for (let i = 0; i < 3; i++) game.press('s');
            game.press('s');
            for (let i = 0; i < 6; i++) game.press('w');
            check(game.sanity === 53, 'new sector');
            game.press('e');
            check(game.sanity === 53, 'known sector');
            // Visit new streets until Dmytro stops. No physical ending or timer.
            for (const key of [...'e'.repeat(44), 'n', ...'n'.repeat(6), ...'w'.repeat(88)]) {
                if (game.page === 'gameOver') break;
                if (game.page !== 'world') game.press('b');
                game.press(key);
            }
            check(game.page === 'gameOver' && !game.sanity && !game.victory, 'stop');
            window.advanceTime(0);
            return [sectors.size, sites.size, items.size, people.size];
        });
        assert.deepEqual(summary, [54, 53, 12, 5]);
        await page.locator('#lcd-screen').screenshot({ path: 'test-artifacts/story/pausa.png' });
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => window.__game.sanity), 65);
        assert.deepEqual(errors, []);
        console.log('OK: 54 setores, 53 cenas, 12 lembranças, 5 pessoas, limites e reinício.');
    } finally {
        await browser.close();
    }
})().catch(e => { console.error(e); process.exitCode = 1; });
