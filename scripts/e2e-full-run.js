const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
        const errors = [];
        p.on('pageerror', e => errors.push(e.message));
        p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
        const start = async () => {
            await p.goto(process.argv[2] || 'http://localhost:1234');
            await p.waitForFunction(() => !!window.render_game_to_text);
            await p.evaluate(() => document.fonts.ready);
        };
        const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()));
        const sanity = async () => (await state()).characters[0].sanity;
        const press = async (...keys) => {
            for (const key of keys) await p.locator('[data-key=' + key + ']').tap();
        };
        const shot = name => p.locator('#lcd-screen').screenshot({ path: 'test-artifacts/story/' + name + '.png' });
        const north = () => p.evaluate(() => {
            const key = name => document.querySelector('[data-key=' + name + ']').click();
            for (let i = 0; i < 50; i++) {
                const g = window.__game;
                if (g.atBorder && g.page === 'event') return;
                key(g.page === 'world' ? 'n' : 'b');
            }
            throw Error('Não chegou à fronteira');
        });
        await start();
        await shot('estacao');
        assert.equal(await sanity(), 65);
        assert.equal(await p.locator('[data-hit^=cell]').count(), 77);
        await press('n', 'e', 'e');
        assert.equal((await state()).visiblePage, 'dialogue');
        await shot('iryna');
        await p.locator('[data-hit=row0]').tap();
        assert.equal(await sanity(), 79);
        await shot('resposta');
        await press('b', 'a', 'a');
        assert.equal(await sanity(), 79);
        await press('w', 'w');
        await north();
        assert.equal(await sanity(), 49);
        await shot('fronteira');
        await press('s', 'a');
        assert((await state()).state.isVictoryEnding);
        await shot('chegada');
        await press('a');
        assert.equal(await sanity(), 65);
        await north();
        assert.equal(await sanity(), 35);
        assert.equal((await state()).actions.length, 1);
        await shot('hesitacao');
        await press('a', 's', 's', 'w', 'w');
        assert.equal((await state()).visiblePage, 'event');
        await shot('lembranca');
        await press('a', 'b', 'bag');
        assert.equal((await state()).bagItems.length, 1);
        const before = await sanity();
        await press('a');
        await shot('bolsa');
        await press('a', 'a', 'a');
        assert.equal(await sanity(), before + 5);
        await press('b', 'e', 'e', 'n', 'n', 'a');
        assert((await state()).state.isVictoryEnding);
        await press('a', 'n', 'n', 'n');
        await shot('local');
        await press('a');
        assert.equal(await sanity(), 59);
        await press('b', 'a');
        assert.equal((await state()).visiblePage, 'world');
        await press('map');
        await shot('mapa');
        await press('log');
        await shot('diario');
        assert.deepEqual(errors, []);
        console.log('OK: conversa, escolhas, lembrança, diário, hesitação, dois finais de travessia e reinício.');
    } finally {
        await browser.close();
    }
})().catch(e => { console.error(e); process.exitCode = 1; });
