import { STAGE_COLS, STAGE_ROWS, WORLD_COLS, WorldSector } from './WorldMap';
import { Item } from '../entities/Item';
import { rope, ropeSites } from './Crossing';
import { survivors } from './Survivors';
import { ItemSeeds } from '../seeds/ItemSeeds';

export type Cell = { col: number; row: number };
export type EnemyKind = 'Mutante' | 'Soldado' | 'Rebelde' | 'Saqueador';
export type Enemy = Cell & { kind: EnemyKind; alerted: boolean };
export const directions = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
export const distance = (a: Cell, b: Cell) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
export const same = (a: Cell, b: Cell) => distance(a, b) === 0;
export const inside = ({ col, row }: Cell) => col >= 0 && col < STAGE_COLS && row >= 0 && row < STAGE_ROWS;
export const neighbors = (p: Cell) =>
    Object.values(directions)
        .map(([x, y]) => ({ col: p.col + x, row: p.row + y }))
        .filter(inside);
export const riskLabels = ['Risco baixo', 'Risco moderado', 'Risco alto'];
export const riskColors = ['#426248', '#89632e', '#862f2a'];
export const enemyKinds: EnemyKind[] = ['Mutante', 'Soldado', 'Rebelde'];

export function nextStep(from: Cell, goal: Cell, blocked: (p: Cell) => boolean) {
    const queue = neighbors(from)
        .filter((p) => !blocked(p))
        .map((cell) => ({ cell, first: cell }));
    const seen = new Set([from, ...queue.map((n) => n.cell)].map((p) => p.row * STAGE_COLS + p.col));
    for (let i = 0; i < queue.length; i++) {
        const { cell, first } = queue[i];
        if (same(cell, goal)) return first;
        for (const p of neighbors(cell)) {
            const key = p.row * STAGE_COLS + p.col;
            if (seen.has(key) || blocked(p)) continue;
            seen.add(key);
            queue.push({ cell: p, first });
        }
    }
}

// A fixed ground plan for each type of district added around the original city.
const plans: Partial<Record<WorldSector['landmark'], readonly string[]>> = {
    bridge: [
        '...........',
        '.##.....#..',
        '......H....',
        '....#...E..',
        '..+.....#..',
        '....#..+...',
        '...........',
    ],
    station: [
        '...........',
        '.#..#.#....',
        '....H...#..',
        '........E..',
        '..+.#..#...',
        '.....+..E..',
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
        '..+......E.',
        '......+.#..',
        '...........',
    ],
    school: [
        '...........',
        '..#..##....',
        '..H.....E..',
        '....#....#.',
        '..+...#....',
        '.....+.....',
        '...........',
    ],
    palace: [
        '...........',
        '...##.#....',
        '.....H.....',
        '.#......E..',
        '..+..#.....',
        '......+....',
        '...........',
    ],
};
const streetPlan = [
    '...........',
    '..#.#......',
    '.....#H.#..',
    '....#...E..',
    '..+........',
    '...#..+.E..',
    '...........',
];

function districtBoard(sector: WorldSector, seed: number) {
    const site = { col: 0, row: 0 };
    const obstacles: WorldSector['objects'] = [];
    const loot: Array<Cell & { item: ReturnType<typeof ItemSeeds.getFixedItem> }> = [];
    const enemies: Enemy[] = [];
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
            if (symbol === '+') loot.push({ ...pos, item: ItemSeeds.getFixedItem(seed + loot.length) });
            if (symbol === 'E' && enemies.length < sector.danger)
                enemies.push({
                    ...pos,
                    alerted: false,
                    kind: enemyKinds[(seed + enemies.length) % enemyKinds.length],
                });
        });
    });
    return { site, obstacles, enemies, loot, npc: survivors[sector.id] };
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
    const homes = [
        { col: 6, row: 3 },
        { col: 9, row: 4 },
    ];
    const enemies: Enemy[] = homes.slice(0, sector.kind === 'border' ? 1 : sector.danger).map((home, i) => ({
        ...home,
        alerted: false,
        kind: enemyKinds[(seed + i) % enemyKinds.length],
    }));
    // The outer lanes remain walkable. Both patrols are visible before they detect Dmytro.
    if (sector.id === 'e2' || sector.kind === 'border') {
        enemies.push({ col: 1, row: 3, alerted: false, kind: sector.kind === 'border' ? 'Rebelde' : 'Soldado' });
        if (sector.kind === 'border') enemies.push({ col: 9, row: 4, alerted: false, kind: 'Rebelde' });
    }
    const item = ropeSites.includes(sector.id) ? new Item(rope) : ItemSeeds.getFixedItem(seed);
    const loot = [{ col: 3, row: 4, item }];
    return { site, obstacles, enemies, loot, npc: survivors[sector.id] };
}
