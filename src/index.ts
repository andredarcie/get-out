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
    const { page, steps, sector, sanity } = game;
    game.press(key);
    draw();
    const mixer = audio.start(game);
    if (!mixer) return;
    if (game.page === 'gameOver') return mixer.cue(game.victory ? 'win' : 'loss');
    if (steps !== game.steps && page === 'world') mixer.step();
    if (game.sector !== sector && page === 'world') mixer.cue('sector');
    else if (game.sanity > sanity) mixer.cue('found');
    else if (game.sanity < sanity) mixer.cue('doubt');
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
            { name: 'Dmytro', sanity: game.sanity, stopped: game.page === 'gameOver' && !game.victory },
        ],
        exits: game.sector.exits,
        objects: game.objects,
        near: game.target?.label,
        actions: game.actions,
        cursor: game.cursor,
        bagItems: game.bag.map(item => item.name),
        npc: game.board.npc && { name: game.board.npc.name, col: game.board.npc.col, row: game.board.npc.row },
        loot: game.loot.map(({ col, row, item }) => ({ col, row, item: item.name })),
        site: { ...game.board.site, risk: game.risk },
        reflection: game.response,
        effect: game.effect,
        display: root.getAttribute('aria-label'),
        muted: audio.muted,
        controls: 'Setas: mover ou escolher. Enter: A. Esc: B. M: mapa. B: bolsa. L: diário. F: tela. V: som.',
    });
}
Object.assign(window, {
    __game: game,
    render_game_to_text: snapshot,
    advanceTime: () => draw(),
});
draw();
