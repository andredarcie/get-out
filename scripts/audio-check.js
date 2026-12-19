const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(() => {
            const connect = AudioNode.prototype.connect;
            AudioNode.prototype.connect = function (target, ...args) {
                if (target === this.context.destination) {
                    window.meter = this.context.createAnalyser();
                    window.meter.fftSize = 8192;
                    connect.call(this, window.meter);
                }
                return connect.call(this, target, ...args);
            };
        });
        await page.goto(process.argv[2] || 'http://localhost:1234');
        await page.waitForFunction(() => !!window.render_game_to_text);
        const measure = async () => page.evaluate(() => {
            const data = new Float32Array(window.meter.fftSize);
            window.meter.getFloatTimeDomainData(data);
            return Math.max(...data.map(Math.abs));
        });
        const playing = async () => {
            await page.waitForFunction(() => window.meter?.context.state === 'running');
            await page.waitForTimeout(750);
            const peak = await measure();
            assert(peak > .001 && peak < 1, 'Sinal inválido: ' + peak);
            return peak;
        };
        assert.equal(await page.evaluate(() => !!window.meter), false);
        await page.keyboard.press('ArrowLeft');
        const music = await playing();
        await page.waitForTimeout(1800);
        const sustain = await measure();
        assert(sustain > .001);
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(110);
        const step = await measure();
        assert(step > .01 && step < 1);
        await page.keyboard.press('v');
        await page.waitForFunction(() => window.meter.context.state === 'suspended');
        await page.reload();
        await page.waitForFunction(() => !!window.render_game_to_text);
        await page.keyboard.press('ArrowLeft');
        assert.equal(await page.evaluate(() => !!window.meter), false);
        await page.click('#sound');
        const resumed = await playing();
        assert.deepEqual(errors, []);
        console.log({ music, sustain, step, resumed });
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
