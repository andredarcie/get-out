import type { Survivor } from './Survivors';
import { signs } from './Atlas';
import type { Game } from '../Game';
import { Direction, STAGE_COLS, STAGE_ROWS, WorldSector } from './WorldMap';
import { riskColors, same } from './Tactics';
import { repeat } from './Print';
import { ink, walker } from './Segments';
import { cellSize, atCell } from './Terrain';

const bearings = { n: 0, e: 90, s: 180, w: 270 };
const ivory = '#efe8ba';
const red = '#932e20';

function player(direction: Direction, step: number) {
    return `<g fill="${ink}" color="${ink}">
        <g transform="scale(${direction === 'w' ? -1 : 1} 1) translate(0 2)">${walker(step)}</g>
        <path transform="rotate(${bearings[direction]})" d="M-10-26L0-33l10 7z" fill="${red}" stroke="${ivory}" stroke-width="1.4"/>
    </g>`;
}
function survivor(npc: Survivor) {
    const hats = {
        cap: npc.name === 'Taras'
            ? 'M-13-13v-7q9-13 22-3l4 10h-26z'
            : 'M-10-19l6-6 12 2 5 10-28-3z',
        hood: 'M-15-5q-2-21 15-22 13 2 13 19l-4 3-3-12-13 1-3 13z',
        scarf: 'M-13-6q-1-20 11-21 15-1 14 20l-5-8-8-5-7 7-1 7z',
        glasses: 'M-12-10q-3-11 7-13 5-8 11-1l6 10-10-5-11 6z',
    };
    const face = npc.portrait === 'glasses'
        ? '<path d="M-8-12h6v5h-6zm10 0h6v5H2zM-2-10h4" fill="none" stroke="currentColor" stroke-width="2"/>'
        : '<path d="M-5-12h3v3h-3zm8 0h3v3H3z"/>';
    const collar = npc.portrait === 'scarf' ? 'M-12-5L0-1l11-4-2 6-6 2 4 8H2L-2 3-9 1z'
        : npc.name === 'Taras' ? 'M-11 2L0 8l10-6-10 11z' : 'M-8-3L0 3l8-6-8 11z';
    return `<g transform="translate(-6 2)" fill="${ink}" color="${ink}">
        <path d="M-10-13a10 11 0 1 1 20 0v5L6-3H-6l-4-5z
            M-9-4Q-17-3-18 10l4 3 4-9-3 11h25L9 3l6 4 8-9-4-2-5 5-6-5z
            M-9 13h7v10h-12v-4l5-1zm11 0h7v5l5 1v4H2z"/>
        <ellipse cy="-11" rx="8" ry="7" fill="${ivory}"/>
        ${face}<path d="${hats[npc.portrait]}"/>
        ${npc.name === 'Taras' ? '<path d="M-10-10L0-6l10-4-2 10L0 6-8 0z"/>' : ''}
        <path d="${collar}" fill="${ivory}"/>
        <path d="M12-28h21v16H22l-7 6 1-6h-4z" stroke="${ivory}" stroke-width="1.6"/>
        <path d="M15-20h15" stroke="${ivory}" stroke-width="4" stroke-dasharray="3 3"/>
    </g>`;
}

function building(s: WorldSector, visited: boolean) {
    const color = visited ? ink : riskColors[s.danger];
    return `<g fill="${ink}">
        <path transform="translate(0 -6) scale(1.18)" fill-rule="evenodd" d="${signs[s.landmark]}"/>
        <path d="M-24 16h48v11h-48z" fill="${color}" stroke="${ink}" stroke-width="2"/>
        ${visited
            ? `<path d="M-6 20l5 4 8-9" fill="none" stroke="${ivory}" stroke-width="3"/>`
            : repeat(s.danger + 1, i => `<path d="M${-4 - 6 * s.danger + 12 * i} 25l4-7h6l-4 7z" fill="${ivory}"/>`)}
    </g>`;
}

const rock = '<path d="M-26 15l6-14 9-4 7 5-9 13zm18 0L3-2l10 4 4 13zm-1-21 8-10 9 1 7 12-13-4-4 5zM19 14l-2-9 6 1 4 8z"/>';
const wreck = `<path fill-rule="evenodd" d="M-25 6v-9l8-2 6-11H9l9 11 7 2v10H-25zM-12-5h9v-7h-6zm13 0h12l-6-7H1z"/>
    <path d="M-22 9a6 6 0 1 0 12 0 6 6 0 1 0-12 0zm32 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0z"/>
    <path d="M-18 9h4m28 0h4" stroke="${ivory}" stroke-width="3"/>`;
const pine = '<path d="M0-25L-13-7h6L-18 6h9l-12 11h17v7h8v-7h17L10 6h8L7-7h6z"/>';

// The same cutouts are used on the ground, on the map and in the bag.
const supplies: Record<string, string> = {
    Chave: 'M-17-7a10 10 0 1 0 20 0 10 10 0 1 0-20 0M-12-7a5 5 0 1 0 10 0 5 5 0 1 0-10 0M1-2l16 15-4 4-4-4-3 3-4-4 3-3-7-7z',
    Relógio: 'M-15 1a15 15 0 1 0 30 0 15 15 0 1 0-30 0M-11 1a11 11 0 1 0 22 0 11 11 0 1 0-22 0M-2-8h4v8l6 4-2 3-8-5zM-5-18H5v3H-5z',
    'Fita cassete': 'M-18-12h36v25h-36zM-13-7h26v9h-26zM-9-5h5v5h-5zm13 0h5v5H4zM-10 10l3-5H7l3 5z',
    Bilhete: 'M-18-11h36v7l-4 4 4 4v7h-36V4l4-4-4-4zM-10-5H4v3h-14zm0 6H0v3h-10zm18-8h3V7H8z',
    'Estrela de papel': 'M0-18l5 12 14 1L8 4l4 13L0 9l-12 8 4-13-11-9 14-1z',
    Desenho: 'M-18 0L0-16 18 0h-4v15h-28V0zM-9 1h6v6h-6zM2 1h7v13H2z',
    'Botão azul': 'M-17 0a17 17 0 1 0 34 0 17 17 0 1 0-34 0M-8-8h6v6h-6zM2-8h6v6H2zM-8 2h6v6h-6zM2 2h6v6H2z',
    Postal: 'M-18-12h36v24h-36zM7-8h7v6H7zM-14 0H2v3h-16zm0 5H0v3h-14z',
    Partitura: 'M-10 9V-12l23-5v23a6 5 0 1 1-4-5V-9L-6-6v15a6 5 0 1 1-4-5z',
    Carta: 'M-17-12L0 0l17-12zM-17-7L0 5l17-12v19h-34z',
    Fotografia: 'M-15-16H15V16h-30zM-11-12v19h22v-19zM-10 5l7-10 5 6 4-3 4 7zM5-10h4v4H5z',
    Caderno: 'M-15-16h5v32h-5zm8 0H14v32H-7zM-4-9H10v4H-4zm0 7H6v3H-4z',
};

export function supply(name: string, inverted = false, ground = false) {
    const color = inverted ? ivory : ink;

    return `<g fill="${color}">
        ${ground ? `<path d="M-23-9v-13h12m22 0h12v13m0 18v13H11m-22 0h-12V9" stroke="${ivory}" stroke-width="4" fill="none"/>` : ''}
        <path d="${supplies[name]}" fill-rule="evenodd"/>
    </g>`;
}


type Hit = (key: string, x: number, y: number, w: number, h: number) => string;

export function boardArt(g: Game, hit: Hit) {
    const board = g.board;
    const inactive = `<defs><g id="idle-pose" color="${ink}">${walker(0)}</g></defs>`;
    const objects = g.loot;
    const tiles = repeat(STAGE_COLS * STAGE_ROWS, (i) => {
        const tile = { col: i % STAGE_COLS, row: Math.floor(i / STAGE_COLS) };
        const obstacle = g.objects.find((p) => same(p, tile));
        const npc = board.npc;
        const loot = objects.find((p) => same(p, tile));
        let art = '';
        if (same(g, tile)) art = player(g.facing, g.steps);
        else if (npc && same(npc, tile)) art = survivor(npc);
        else if (loot) art = supply(loot.item.name, false, true);
        else if (same(board.site, tile)) art = building(g.sector, g.explored.has(g.sector.id));
        else if (obstacle) {
            const angle = ((i * 13) % 17) - 8;
            art =
                obstacle.kind === 'tree'
                    ? pine
                    : obstacle.kind === 'car'
                      ? `<g transform="rotate(${angle})">${wreck}</g>`
                      : `<g transform="scale(${i % 2 ? 1 : -1} 1)">${rock}</g>`;
        }
        const sprite = art ? `<g class="segment">${art}</g>` : '<use href="#idle-pose" y="2" opacity=".052"/>';
        const target = hit('cell' + i, -cellSize / 2, -cellSize / 2, cellSize, cellSize);
        return `<g transform="${atCell(tile)}">${sprite}${target}</g>`;
    });
    const route = (dir: Direction, x: number, y: number) =>
        g.sector.exits[dir]
            ? `<g transform="translate(${x} ${y})">
          <path d="M-21-18h42v36h-42z" stroke="#d5d7ae" stroke-width="2" fill="${ink}"/>
          <path transform="rotate(${bearings[dir]})" d="M-14 0 0-14 14 0H5v12H-5V0z" fill="#dedcbb"/>
          ${hit(dir, -32, -30, 64, 60)}
        </g>`
            : '';
    return inactive + tiles + route('n', 35, 113) + route('w', 35, 290) + route('e', 765, 290) + route('s', 765, 467);
}
