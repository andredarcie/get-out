/* Run against a Parcel server with node scripts/e2e-full-run.js [url]. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs');
const dir = 'test-artifacts/lcd';
fs.mkdirSync(dir, { recursive: true });

(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, hasTouch: true });
        page.setDefaultTimeout(2500);
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (msg) => {
            if (msg.type() === 'error') errors.push(msg.text());
        });
        const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
        const shot = async (name) => {
            await page.waitForTimeout(160);
            await page.screenshot({ path: dir + '/' + name + '.png' });
        };
        const press = async (...keys) => {
            for (const key of keys) await page.locator('[data-key=' + key + ']').tap({ timeout: 2200 });
        };
        const screen = async (name) => assert.equal((await state()).visiblePage, name);
        const settle = async (n) => {
            await screen('skillCheck');
            await page.evaluate((value) => {
                const random = Math.random;
                Math.random = () => (value - 0.5) / 6;
                try {
                    window.advanceTime(1200);
                } finally {
                    Math.random = random;
                }
            }, n);
            assert.equal((await state()).dice.result, n);
        };
        await page.goto(process.argv[2] || 'http://localhost:1234');
        await page.waitForFunction(() => !!window.render_game_to_text);
        await page.evaluate(() => document.fonts.ready);
        await screen('world');
        assert.equal((await state()).characters.length, 1);
        await shot('inicio');
        await press('a');
        await screen('help');
        await press('a');
        await press('full');
        await page.waitForFunction(
            () => document.fullscreenElement || document.body.classList.contains('expanded'),
        );
        await press('full');
        await page.waitForFunction(
            () => !document.fullscreenElement && !document.body.classList.contains('expanded'),
        );
        await press('s', 's');
        assert.equal((await state()).state.playerRow, 2);
        await press('n', 'w');
        assert.equal((await state()).near, 'Mala de viagem');
        await page.evaluate(() => {
            Math.random = () => 0.34;
        });
        await press('a', 'a', 's', 'a', 's', 'a');
        await screen('itemPicker');
        assert.equal((await state()).marked.length, 2);
        await shot('achados');
        await press('b', 'bag', 'a', 'a');
        await screen('item');
        assert.deepEqual((await state()).bagItems, ['Diário x 2']);
        await press('b', 'b', 'e', 'n', 'n');
        assert.equal((await state()).characters[0].sanity, 96);
        await shot('correios');
        await press('a', 'b');
        await screen('world');
        await press('n', 'a', 'a', 'b');
        await settle(1);
        await shot('falha');
        await press('a', 'bag');
        assert.equal((await state()).characters[0].afflictions, 'Culpa');
        assert.equal((await state()).characters[0].sanity, 66);
        await press('a', 'a');
        assert.equal((await state()).characters[0].afflictions, '');
        assert.deepEqual((await state()).bagItems, ['Diário']);
        await press('a', 's', 'a');
        assert.deepEqual((await state()).bagItems, []);
        await press('b', 's', 'n');
        assert.equal((await state()).characters[0].sanity, 66);
        await press('log');
        await shot('diario');
        await press('b', 'n', 'n', 'n', 'a', 'a');
        await settle(1);
        await press('a', 'n', 'n', 'n', 'n', 'a', 'a');
        await settle(1);
        await press('a');
        await screen('gameOver');
        assert.equal((await state()).characters[0].sanity, 0);
        assert.equal((await state()).state.isVictoryEnding, false);
        await shot('derrota');
        await press('a');
        assert.equal((await state()).state.visitedSectorsCount, 1);
        assert.equal((await state()).characters[0].afflictions, '');
        await page.setViewportSize({ width: 390, height: 844 });
        await shot('celular');
        await press('b', 'n', 'a', 'b', 'b');
        await screen('world');
        await press('map');
        await page.locator('[data-hit=pin2]').tap();
        assert.equal((await state()).cursor, 2);
        await shot('mapa');
        await press('b', 'sound');
        assert.equal((await state()).muted, true);
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Enter');
        await shot('escolha');
        await page.locator('[data-hit=row0]').tap();
        await settle(6);
        await shot('dado');
        await press('a', 'n', 'n', 'n', 'n', 's', 'a');
        assert.equal((await state()).characters[0].sanity, 86);
        await press('n', 'n', 'n', 'n', 'a');
        await screen('event');
        await press('s', 'a');
        await settle(3);
        await press('a');
        await screen('gameOver');
        assert.equal((await state()).state.isVictoryEnding, true);
        await shot('vitoria');
        await press('a', 'n', 'b', 'n', 'a', 's', 'a');
        assert.equal((await state()).state.playerRow, 1);
        await screen('world');
        assert.deepEqual(errors, []);
        console.log(
            'OK: solo, cache, bag, roll lock, both criticals, health, logs, map, endings, restart, touch & keyboard.',
        );
    } finally {
        await browser.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
