// Run from the get-out checkout with Playwright installed.
// node scripts/playtest-solo.js [game-url] [new-output-directory] [desvios]
// The game provides all randomness. No roll, player or world state is injected.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const url = process.argv[2] || 'http://localhost:1234';
const out = process.argv[3] || 'test-artifacts/balance-' + Date.now();
fs.mkdirSync(out, { recursive: true });
const logFile = path.join(out, 'partidas.jsonl');
const modes =
    process.argv[4] === 'desvios' ? ['preparo', 'corda'] : ['flanco', 'centro', 'gelo', 'coleta', 'bolsa'];
const total = 100;

function play({ id, mode }) {
    const game = window.__game;
    const exploring = mode === 'coleta' || mode === 'bolsa';
    const useBag = mode === 'bolsa';
    const borderIce = mode === 'gelo' || mode === 'corda';
    const history = [],
        dice = [],
        uses = [],
        visits = [],
        actions = [],
        talks = new Set(),
        searched = new Set();
    const logState = () => JSON.parse(window.render_game_to_text());
    const check = (ok, msg) => {
        if (!ok)
            throw Error(
                [id, mode, msg, game.location, game.page, game.col, game.row, actions.slice(-15)].join(' / '),
            );
    };
    function click(key) {
        check(actions.length < 600, 'Limite de segurança, partida incompleta');
        document.querySelector('[data-key="' + key + '"]').click();
        actions.push(key);
    }
    if (game.page === 'gameOver') click('a');
    const start = logState();
    check(
        start.visiblePage === 'world' &&
            game.sanity === 100 &&
            game.steps === 0 &&
            game.location === 'E6' &&
            game.col === 5 &&
            game.row === 5 &&
            !game.bag.length &&
            !game.explored.size &&
            game.visited.size === 1 &&
            !game.gifts.size &&
            game.board.npc?.name === 'Iryna',
        'Início inválido',
    );
    let healing = 0,
        cures = 0,
        items = 0,
        gate = null,
        lossReason = '',
        lossSector = '',
        travelLoss = 0,
        combatLoss = 0,
        borderLoss = 0;
    const same = (a, b) => a.col === b.col && a.row === b.row;
    const count = () => game.bag.reduce((n, i) => n + i.amount, 0);
    const distance = (a, b) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
    const directions = [
        ['n', 0, -1],
        ['w', -1, 0],
        ['e', 1, 0],
        ['s', 0, 1],
    ];
    function walk(target) {
        if (same(game, target)) return 'a';
        const q = [{ col: game.col, row: game.row }],
            seen = new Set([game.row * 11 + game.col]);
        for (let i = 0; i < q.length; i++) {
            for (const [key, dx, dy] of directions) {
                const p = { col: q[i].col + dx, row: q[i].row + dy, first: q[i].first || key };
                const k = p.row * 11 + p.col;
                if (
                    p.col < 0 ||
                    p.col > 10 ||
                    p.row < 0 ||
                    p.row > 6 ||
                    seen.has(k) ||
                    game.objects.some((o) => same(o, p))
                )
                    continue;
                if (same(p, target)) return p.first;
                q.push(p);
                seen.add(k);
            }
        }
        check(false, 'Sem caminho para ' + JSON.stringify(target));
    }
    function direction() {
        // Keep one ration for the patrol. The remaining moves match the unprepared flank.
        if (mode === 'preparo' && game.location === 'E6') {
            if (!talks.has('Iryna')) return walk(game.board.npc);
            const food = game.board.loot.find((p) => p.item.name === 'Provisões');
            if (food) return walk(food);
        }
        // Enter D5 from the south, pick up the rope and follow the western edge up to D1.
        if (mode === 'corda') {
            if (game.location === 'E6') return game.row > 0 ? 'n' : 'w';
            if (game.location === 'D6') return 'n';
            if (game.location === 'D5' && !game.bag.some((item) => item.name === 'Corda')) {
                if (game.row === 6 && game.col > 3) return 'w';
                return walk(game.board.loot.find((p) => p.item.name === 'Corda'));
            }
            if (game.location === 'D1') return game.row > 0 ? 'n' : 'e';
            if (game.location === 'E1') return walk(game.board.site);
            if (game.location === 'D5' && game.row === 4 && game.col > 0) return 'w';
            return 'n';
        }
        if (mode === 'flanco' || mode === 'preparo') {
            if (game.location === 'E1') return walk(game.board.site);
            if (game.location === 'E6' && game.row > 0) return 'n';
            return game.col > 0 ? 'w' : 'n';
        }
        if (!exploring) return game.target && game.location === 'E1' ? 'a' : 'n';
        if (game.location === 'E1') return walk(game.board.site);
        const npc = game.board.npc;
        if (npc && !talks.has(npc.name)) return walk(npc);
        if (game.board.loot.length) {
            const closest = [...game.board.loot].sort((a, b) => distance(game, a) - distance(game, b))[0];
            return walk(closest);
        }
        if (!searched.has(game.location)) return walk(game.board.site);
        return game.row === 0 && game.col === 5 ? 'n' : walk({ col: 5, row: 0 });
    }
    function medicate() {
        const missing = 100 - game.sanity;
        let index = game.bag.findIndex((i) => i.status && i.status.name === game.status?.name);
        if (index < 0)
            index = game.bag.findIndex(
                (i) => i.recovery > 0 && (i.recovery <= missing || (game.location === 'E1' && missing > 0)),
            );
        if (index < 0) return false;
        const name = game.bag[index].name,
            before = game.sanity,
            status = game.status?.name,
            n = count();
        click('bag');
        for (let j = 0; j < index; j++) click('s');
        click('a');
        check(game.page === 'item' && game.selectedItem.name === name, 'Item incorreto');
        click('a');
        check(game.page === 'bag' && count() === n - 1, 'Falha no uso de item');
        click('b');
        const cure = status && !game.status ? status : null;
        if (cure) cures++;
        healing += game.sanity - before;
        uses.push({ name, location: game.location, recovery: game.sanity - before, cure });
        return true;
    }
    while (game.page !== 'gameOver') {
        if (visits.at(-1) !== game.location) visits.push(game.location);
        if (game.page === 'world') {
            if (useBag && medicate()) continue;
            const key = direction(),
                before = game.sanity,
                beforeLoc = game.location,
                n = count(),
                steps = game.steps;
            click(key);
            items += count() - n;
            travelLoss += before - game.sanity;
            if (game.location !== beforeLoc)
                history.push({ entered: game.location, before, after: game.sanity, status: game.status?.name });
            if (!game.sanity) {
                lossReason = 'viagem';
                lossSector = game.location;
            }
            check(game.steps > steps || game.page !== 'world', 'Sem progresso');
        } else if (game.page === 'dialogue') {
            const npc = game.conversation.npc.name;
            if ((!exploring && mode !== 'preparo') || talks.has(npc)) click('b');
            else {
                talks.add(npc);
                click('a');
                click('a');
            }
        } else if (game.page === 'event') {
            if (game.location === 'E1') {
                gate = game.sanity;
                if (mode === 'corda' || mode === 'preparo')
                    check(game.crossings[borderIce ? 0 : 1].prepared, 'Recurso não disponível');
                if (!borderIce) click('s');
                click('a');
            } else if (exploring) {
                searched.add(game.location);
                click('a');
            } else click('b');
        } else if (game.page === 'combat') {
            click('a');
        } else if (game.page === 'skillCheck') {
            const type = game.test,
                min = game.threshold,
                hp = game.sanity,
                opponent = game.opponent?.kind;
            check(game.remaining > 0, 'Rolagem esperada');
            window.advanceTime(1200);
            const face = game.roll;
            check(face >= 1 && face <= 6 && !game.remaining, 'Dado inválido');
            click('a');
            if (type === 'fight') combatLoss += hp - game.sanity;
            if (type === 'border') borderLoss += hp - game.sanity;
            dice.push({
                type,
                opponent,
                min,
                face,
                pass: face >= min,
                before: hp,
                after: game.sanity,
                location: game.location,
            });
            if (!game.sanity) {
                lossReason = type === 'border' ? 'fronteira' : 'combate';
                lossSector = game.location;
            }
        } else check(false, 'Tela inesperada');
    }
    const end = logState();
    check(end.visiblePage === 'gameOver' && !!game.ending, 'Sem tela final');
    check(
        game.victory ? game.sanity > 0 && game.location === 'E1' && gate !== null : game.sanity === 0,
        'Fim inconsistente',
    );
    check(100 - combatLoss - travelLoss - borderLoss + healing === game.sanity, 'Saldo de sanidade inconsistente');
    const fights = dice.filter((d) => d.type === 'fight');
    return {
        id,
        mode,
        victory: game.victory,
        sanity: game.sanity,
        steps: game.steps,
        gate,
        lossReason,
        lossSector,
        fights: fights.length,
        defeats: fights.filter((d) => !d.pass).length,
        searches: searched.size,
        items,
        uses: uses.length,
        healing,
        cures,
        travelLoss,
        combatLoss,
        borderLoss,
        borderRoll: dice.find((d) => d.type === 'border')?.face ?? null,
        ending: game.ending,
        finalScreen: end.visiblePage,
        visits,
        history,
        dice,
        medicine: uses,
        controls: actions.join(' '),
        talks: [...talks],
    };
}

(async () => {
    const browser = await chromium.launch({
        headless: true,
        ...(fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
    });
    try {
        const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        const response = await p.goto(url, { waitUntil: 'load' });
        if (!url.startsWith('file:')) assert.equal(response.status(), 200);
        await p.waitForFunction(() => !!window.__game && !!window.render_game_to_text);
        await p.evaluate(() => document.fonts.ready);
        await p.locator('#sound').click();
        assert.equal(await p.locator('[data-hit^=cell]').count(), 77);
        const metadata = {
            url,
            browser: browser.version(),
            modes,
            assets: await p.evaluate(() => Array.from(document.scripts, (s) => s.src)),
            started: new Date().toISOString(),
        };
        fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(metadata, null, 2));
        await p.screenshot({ path: path.join(out, 'inicio.png') });
        if (fs.existsSync(logFile)) throw Error('Escolha outra pasta, já existe relatório.');
        const results = [],
            shots = new Set();
        for (let n = 0; n < total; n++) {
            const mode = modes[n % modes.length];
            const result = await p.evaluate(play, { id: n + 1, mode });
            assert.deepEqual(errors, []);
            results.push(result);
            fs.appendFileSync(logFile, JSON.stringify(result) + '\n');
            const ending = result.victory ? 'vitoria' : 'derrota';
            if (!shots.has(ending)) {
                await p.screenshot({ path: path.join(out, ending + '.png') });
                shots.add(ending);
            }
            if ((n + 1) % 10 === 0)
                console.log('Partidas', n + 1, 'vitórias', results.filter((r) => r.victory).length);
        }
        assert.equal(results.length, 100);
        for (const mode of modes) {
            const rows = results.filter((r) => r.mode === mode);
            const avg = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
            console.log(
                mode,
                JSON.stringify({
                    wins: rows.filter((r) => r.victory).length,
                    sanity: avg('sanity'),
                    fights: avg('fights'),
                    steps: avg('steps'),
                    gate: rows.filter((r) => r.gate !== null).length,
                }),
            );
        }
    } finally {
        await browser.close();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
