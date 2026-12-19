import { STAGE_COLS, STAGE_ROWS, WORLD_COLS, WorldSector } from './WorldMap';
import { keepsakes } from './Reflections';
import { survivors } from './Survivors';

export type Cell = { col: number; row: number };
export const directions = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
export const distance = (a: Cell, b: Cell) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
export const same = (a: Cell, b: Cell) => distance(a, b) === 0;
export const inside = ({ col, row }: Cell) => col >= 0 && col < STAGE_COLS && row >= 0 && row < STAGE_ROWS;
export const riskLabels = ['Impacto leve', 'Impacto médio', 'Impacto forte'];
export const riskColors = ['#426248', '#89632e', '#862f2a'];
// A fixed ground plan for each type of district added around the original city.
const plans: Partial<Record<WorldSector['landmark'], readonly string[]>> = {
    bridge: [
        '...........',
        '.##.....#..',
        '......H....',
        '....#......',
        '..+.....#..',
        '....#..+...',
        '...........',
    ],
    station: [
        '...........',
        '.#..#.#....',
        '....H...#..',
        '...........',
        '..+.#..#...',
        '.....+.....',
        '...........',
    ],
    pool: [
        '...........',
        '...#####...',
        '...#...#...',
        '...#...#E..',
        '..+....H...',
        '....+..#...',
        '...........',
    ],
    park: [
        '...........',
        '..#.....#..',
        '....#H.....',
        '.#...#.....',
        '..+........',
        '......+.#..',
        '...........',
    ],
    school: [
        '...........',
        '..#..##....',
        '..H........',
        '....#....#.',
        '..+...#....',
        '.....+.....',
        '...........',
    ],
    palace: [
        '...........',
        '...##.#....',
        '.....H.....',
        '.#.........',
        '..+..#.....',
        '......+....',
        '...........',
    ],
};
const streetPlan = [
    '...........',
    '..#.#......',
    '.....#H.#..',
    '....#......',
    '..+........',
    '...#..+....',
    '...........',
];

function districtBoard(sector: WorldSector, seed: number) {
    const site = { col: 0, row: 0 };
    const obstacles: WorldSector['objects'] = [];
    const loot: Array<Cell & { item: typeof keepsakes[number] }> = [];

    const plan = plans[sector.landmark] ?? streetPlan;
    plan.forEach((line, row) => {
        [...line].forEach((symbol, index) => {
            const col = sector.x % 2 ? STAGE_COLS - 1 - index : index;
            const pos = { col, row };
            if (symbol === 'H') Object.assign(site, pos);
            if (symbol === '#' && !(sector.x === 4 && col === 5))
                obstacles.push({
                    ...pos,
                    id: 'block-' + col + '-' + row,
                    kind: (col + row) % 3 === 0 ? 'car' : 'rubble',
                    label: 'Obstáculo',
                    solid: true,
                });
            if (symbol === '+') loot.push({ ...pos, item: keepsakes[(seed + loot.length * 5) % keepsakes.length] });

        });
    });
    return { site, obstacles, loot, npc: survivors[sector.id] };
}

export function createBoard(sector: WorldSector) {
    const seed = sector.x + sector.y * WORLD_COLS;
    if (sector.id.startsWith('district-')) return districtBoard(sector, seed);
    const site = { col: 5, row: 2 };
    const obstacles = sector.objects
        .filter((o) => ['rubble', 'car', 'tree'].includes(o.kind) && o.id !== 'g1-ev')
        .map((o) => ({ ...o, col: o.col * 2 + 1, row: o.row * 2 + 1 }));
    for (const [i, [x, y]] of [
        [2, 1],
        [8, 2],
        [3, 5],
        [8, 5],
        [2, 3],
        [7, 1],
    ].entries()) {
        const p = { col: seed % 2 ? 10 - x : x, row: y };
        if (!obstacles.some((o) => same(o, p)) && !same(p, site))
            obstacles.push({
                ...p,
                id: 'debris-' + i,
                kind: i % 2 ? 'car' : 'rubble',
                label: 'Obstáculo',
                solid: true,
            });
    }
    const loot = [{ col: 3, row: 4, item: keepsakes[seed % keepsakes.length] }];
    return { site, obstacles, loot, npc: survivors[sector.id] };
}
