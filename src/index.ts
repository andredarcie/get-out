import { Control, Game } from './Game';
import { STAGE_COLS } from './world/WorldMap';
import { AudioManager } from './managers/AudioManager';
import { LcdRenderer } from './world/LcdRenderer';

const game = new Game();
const audio = new AudioManager();
const root = document.getElementById('lcd-screen')!;
const renderer = new LcdRenderer(root, game);
const announce = document.querySelector('output')!;
const sound = document.getElementById('sound')!;
sound.setAttribute('aria-pressed', String(!audio.muted));

function draw() {
    renderer.render();
    announce.textContent = root.getAttribute('aria-label');
}
function advance(ms: number) {
    const previous = game.dieFace;
    const rolling = game.remaining > 0;
    game.advanceTime(ms);
    if (rolling && (previous !== game.dieFace || !game.remaining)) renderer.render();
    if (rolling && !game.remaining) {
        announce.textContent = 'Dado ' + game.roll + '. ' + root.getAttribute('aria-label');
        audio.result(game);
    }
}
let last = performance.now();
function update() {
    const now = performance.now();
    advance(now - last);
    last = now;
}
setInterval(update, 30);

type Input = Control | 'sound' | 'full';
function press(key: Input) {
    const button = document.querySelector('[data-key="' + key + '"]');
    button?.classList.add('pressed');
    setTimeout(() => button?.classList.remove('pressed'), 120);
    if (key === 'full') {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.fullscreenEnabled)
            document.documentElement.requestFullscreen().catch(() => document.body.classList.toggle('expanded'));
        else document.body.classList.toggle('expanded');
        return;
    }
    if (key === 'sound') {
        audio.toggle();
        sound.setAttribute('aria-pressed', String(!audio.muted));
        audio.start(game)?.click();
        return;
    }
    const { page, steps, sector, status, sanity } = game;
    if (game.remaining) return;
    const alerted = game.board.enemies.some(e => e.alerted);
    game.press(key);
    if (game.remaining) last = performance.now();
    draw();
    const mixer = audio.start(game);
    if (!mixer) return;
    if (game.page === 'gameOver') return mixer.cue(game.victory ? 'win' : 'loss');
    if (game.remaining) return mixer.dice();
    if (steps !== game.steps && page === 'world') mixer.step();
    if (game.page === 'combat' || (!alerted && game.board.enemies.some(e => e.alerted))) mixer.cue('alert');
    else if (game.sector !== sector && page === 'world') mixer.cue('sector');
    else if (steps !== game.steps && game.message.startsWith('Recolhido')) mixer.cue('found');
    else if (page === 'item' && (sanity < game.sanity || (status && !game.status))) mixer.cue('found');
    else if (page !== game.page && (game.page === 'dialogue' || game.page === 'event')) mixer.cue('talk');
    else if (page !== game.page && (game.page === 'map' || game.page === 'log')) mixer.cue('paper');
    else if (page !== game.page && game.page === 'bag') mixer.cue('bag');
    else if (page === 'world' && game.page === 'world') {
        if (steps === game.steps) mixer.cue('blocked');
    } else mixer.click();
}
const keys: Record<string, Input> = {
    ArrowUp: 'n',
    ArrowDown: 's',
    ArrowLeft: 'w',
    ArrowRight: 'e',
    w: 'n',
    s: 's',
    a: 'w',
    d: 'e',
    ' ': 'a',
    Enter: 'a',
    e: 'a',
    Escape: 'b',
    Backspace: 'b',
    m: 'map',
    l: 'log',
    b: 'bag',
    f: 'full',
    x: 'a',
    z: 'b',
    v: 'sound',
};
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('expanded')) {
        document.body.classList.remove('expanded');
        return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || (e.key === 'Escape' && document.fullscreenElement)) return;
    const key = keys[e.key] || keys[e.key.toLowerCase()];
    if (!key) return;
    e.preventDefault();
    if (!e.repeat || (game.page === 'world' && ['n', 's', 'w', 'e'].includes(key))) press(key);
});
document
    .querySelectorAll<HTMLButtonElement>('[data-key]')
    .forEach((b) => (b.onclick = () => press(b.dataset.key as Input)));
root.addEventListener('pointerdown', (e) => {
    const key = (e.target as SVGElement).dataset.hit;
    if (!key || e.button !== 0) return;
    if (key.startsWith('cell')) {
        const i = Number(key.slice(4));
        const dx = (i % STAGE_COLS) - game.col,
            dy = Math.floor(i / STAGE_COLS) - game.row;
        press(!dx && !dy ? 'a' : Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : dy > 0 ? 's' : 'n');
    } else if (key.startsWith('row')) {
        game.cursor = Number(key.slice(3));
        press('a');
    } else if (key.startsWith('pin')) {
        game.cursor = Number(key.slice(3));
        draw();
    } else press(key as Control);
});

function snapshot() {
    return JSON.stringify({
        visiblePage: game.page,
        coordinateSystem: '11x7 slots, origin upper left, right +col, down +row. North at top of map.',
        state: {
            currentMapNodeId: game.sector.id,
            sector: game.sector.name,
            location: game.location,
            playerCol: game.col,
            playerRow: game.row,
            visitedSectorsCount: game.visited.size,
            exploredLocationsCount: game.explored.size,
            currentDay: game.day,
            time: game.time,
            isVictoryEnding: game.victory,
        },
        characters: [
            { name: 'Dmytro', sanity: game.sanity, afflictions: game.status?.name || '', isDead: !game.sanity },
        ],
        exits: game.sector.exits,
        objects: game.objects,
        near: game.target?.label,
        actions: game.actions,
        crossings: game.page === 'event' && game.sector.kind === 'border' ? game.crossings : undefined,
        cursor: game.cursor,
        bagItems: game.bag.map((item) => item.name + item.showAmount()),
        enemies: game.board.enemies,
        npc: game.board.npc && { name: game.board.npc.name, col: game.board.npc.col, row: game.board.npc.row },
        loot: game.board.loot.map(({ col, row, item }) => ({ col, row, item: item.name })),
        site: { ...game.board.site, risk: game.risk },
        dice:
            game.page === 'skillCheck'
                ? { minimum: game.threshold, face: game.dieFace, remaining: game.remaining, result: game.roll }
                : null,
        display: root.getAttribute('aria-label'),
        muted: audio.muted,
        controls: 'Setas: mover ou escolher. Enter: A. Esc: B. M: mapa. B: bolsa. L: diário. F: tela. V: som.',
    });
}
Object.assign(window, {
    __game: game,
    render_game_to_text: snapshot,
    advanceTime: (ms: number) => {
        if (Number.isFinite(ms) && ms >= 0) advance(ms);
        last = performance.now();
        renderer.render();
    },
});
draw();
