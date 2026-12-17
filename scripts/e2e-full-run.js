const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.stack));
        p.setDefaultTimeout(3000);
        await p.goto(process.argv[2] || 'http://localhost:1234');
        await p.waitForFunction(() => !!window.render_game_to_text);
        await p.evaluate(() => document.fonts.ready);
        const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()));
        const press = async (...keys) => {
            for (const key of keys) await p.locator('[data-key=' + key + ']').tap();
        };
        const screen = async (page) => assert.equal((await state()).visiblePage, page);
        const settle = async (face) => {
            await screen('skillCheck');
            await p.evaluate((face) => {
                const save = Math.random;
                Math.random = () => (face - 0.5) / 6;
                try {
                    window.advanceTime(1200);
                } finally {
                    Math.random = save;
                }
            }, face);
            assert.equal((await state()).dice.result, face);
        };
        const shot = async (name) => p.screenshot({ path: 'test-artifacts/lcd/' + name + '.png' });
        fs.mkdirSync('test-artifacts/lcd', { recursive: true });
        assert.equal(await p.locator('[data-hit^=cell]').count(), 77);
        await shot('grade');
        await p.locator('[data-hit=map][y="0"]').tap();
        await screen('map');
        await press('b');
        await press('w', 'w');
        await p.locator('[data-hit=cell47]').tap();
        assert.equal((await state()).bagItems.length, 1);
        assert.equal((await state()).loot.length, 0);
        await press('e', 'e', 'n', 'n');
        await screen('event');
        await press('s', 'a');
        await screen('world');
        await press('a', 'a');
        assert.equal((await state()).dice.minimum, 2);
        await settle(5);
        await press('a');
        assert.equal((await state()).loot.length, 1);
        await press('n', 'n', 'n');
        assert.equal((await state()).state.currentMapNodeId, 'b2');
        await press('n');
        const alerted = await state();
        assert.equal(await p.getByRole('img', {name:/Minimapa/}).getAttribute('aria-label'),
            'Minimapa. Você em E5. Fronteira em E1.');
        assert.ok(alerted.enemies[0].alerted);
        await shot('alerta');
        await press('bag', 'b');
        assert.deepEqual((await state()).enemies, alerted.enemies);
        await press('n');
        assert.notDeepEqual((await state()).enemies, alerted.enemies);
        await press('n');
        await screen('combat');
        await shot('combate');
        await press('b');
        await screen('combat');
        await press('a');
        await settle(6);
        await shot('dado-grade');
        await press('a');
        assert.equal((await state()).enemies.length, 0);
        await press('n', 'n');
        await screen('event');
        await press('a');
        await settle(1);
        await press('a');
        await screen('combat');
        await press('a');
        await settle(1);
        await press('a');
        assert.ok((await state()).characters[0].sanity < 96);
        assert.ok((await state()).characters[0].afflictions);
        await p.evaluate(() => {
            const game = window.__game;
            const original = game.sector;
            game.sector = { ...original, danger: 2, id: 'test-high' };
            game.explored.delete(game.sector.id);
        });
        await press('a');
        await screen('event');
        await shot('risco');
        await press('a');
        assert.equal((await state()).dice.minimum, 4);
        await settle(4);
        await press('a', 'n');
        assert.ok((await state()).bagItems.includes('Kit militar'));
        await press('bag', 's', 'a', 'a');
        assert.ok((await state()).characters[0].sanity > 70);
        await press('b');
        await p.evaluate(()=>{
            const game=window.__game;
            Object.assign(game,new game.constructor());
        });
        await p.keyboard.press('m');
        await screen('map');
        assert.equal(await p.locator('[data-hit^=pin]').count(),54);
        await p.locator('[data-hit=pin4]').tap();
        assert.match((await state()).display,/FRONTEIRA NORTE \/ DESTINO/);
        await shot('mapa-expandido');
        await press('b');
        for(let i=0;i<46;i++){
            await p.keyboard.press('ArrowUp');
            const current=await state();
            if(current.visiblePage==='combat'){
                await press('a');
                await settle(6);
                await press('a');
            } else if(current.visiblePage==='event'){
                if(current.state.currentMapNodeId==='border')break;
                await press('b');
            }
        }
        await screen('event');
        assert.equal((await state()).state.currentMapNodeId,'border');
        await press('s','a');
        await settle(4);
        await press('a');
        assert.ok((await state()).state.isVictoryEnding);
        assert.deepEqual(errors, []);
        console.log('OK: grid, toque, coleta, busca, risco, perseguição por turnos, combate e kit.');
    } finally {
        await browser.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
