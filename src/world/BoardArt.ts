import type { Game } from '../Game';
import { Direction, STAGE_COLS, STAGE_ROWS, WorldSector } from './WorldMap';
import { EnemyKind, riskColors, same } from './Tactics';
import { repeat } from './Print';
import { ink } from './Segments';
import { cellSize, atCell } from './Terrain';

const bearings = { n: 0, e: 90, s: 180, w: 270 };
const ivory = '#efe8ba';
const red = '#932e20';

const shadow = '<path fill="#243027" opacity=".4" d="M-24 15l13-10h29l11 12-7 6h-31z"/>';
const boots = (step: number) =>
    `<path d="M-11 5h10v${step % 2 ? 14 : 18}h-13v-5l3-3zM2 5h10v${step % 2 ? 12 : 8}l3 3v4H2z"/>`;

function player(direction: Direction, step: number) {
    const rear = direction === 'n';
    const side = direction === 'e' || direction === 'w';
    return `<g fill="${ink}">
      <path d="M-27-27h54v54h-54z" fill="#f2e9b5" stroke="${ink}" stroke-width="2.5"/>
      <path d="M-27-14v-13h13m28 0h13v13m0 28v13H14m-28 0h-13V14" stroke="#8f311f" stroke-width="5" fill="none"/>
      <g transform="scale(${direction === 'w' ? -1 : 1} 1)">${boots(step)}
        <path d="M-13 13l-2-3-5-1 1-13 8-6h20l8 4 4 14-6 2-4 5-14-2z"/>
        <path d="M-12-7l-1-8 7-8H6l7 7v10l-6 6H-6z"/>
        <path d="M-10-13l6-8h8l-8 4-3 7z" fill="#98a98a"/>
        ${
            rear
                ? `<path d="M-10-6h20l2 6v12h-24V0z" stroke="${ink}" stroke-width="2" fill="#728065"/>
            <path d="M-8-4H8v6H-8zm-1 9H9v5H-9z"/><path d="M-4-2h8v4h-8z" fill="${ivory}"/>`
                : `<path d="M${side ? '4' : '-8'}-15H11l-2 6H1z" fill="${ivory}"/>
             <path d="M-11-5L4 9m-17-6 10 8M9-3l-4 9" stroke="#9eaa87" stroke-width="2"/>`
        }
        <path d="M-13-8l10 4L13-9l-3 6-8 3-13-3z" fill="#cb4b27"/>
      </g>
      <path transform="rotate(${bearings[direction]})" d="M-10-24L0-31l10 7z" fill="#9d321f" stroke="#331e16" stroke-width="1.5"/>
    </g>`;
}

function survivor(scarf: boolean) {
    return `<g transform="translate(-5 2)" fill="#1e3228">
        ${boots(1)}
        <path d="M-15 14l4-12-6 6-3-7 4-9 9-4h15l8 7 3 12-5 1-3-6 4 12z"/>
        <path d="M-11-8v-9l7-8H5l6 7v10l-4 4H-6z"/>
        <path d="M-8-15l4-4H4l4 4-2 8-5 2-6-2z" fill="#d4d3a8"/>
        <path d="M-6-14h4v3h-4zm8 0h4v3H2z"/>
        <path d="M-10-6L1-3l10-4-2 6-5 2 3 10H2L-1 1l-8-2z" fill="${scarf ? '#b85334' : '#a4ad87'}"/>
        <path d="M-12 4l6 3 11-3m1-1 5 2" stroke="#99ad8a" stroke-width="2" fill="none"/>
        <path d="M10-29h24v18H21l-8 7 1-7h-4z" stroke="${ivory}" stroke-width="2" fill="#21553e"/>
        <path d="M14-20h16" stroke="${ivory}" stroke-width="4" stroke-dasharray="3 3"/>
    </g>`;
}

function threat(kind: EnemyKind, step: number, alert: boolean) {
    const mutant = kind === 'Mutante';
    return `<g fill="${ink}" transform="translate(-3 1)">
      ${boots(step)}
      ${
          mutant
              ? `<path d="M-6-20l12-2 2 9 8 5-2 8 8 7-2 9-4-7-3 5V7L7 3l-1 9-15-2-6-9-7 11-2-10 9-15z"/>
        <path d="M-8-17l6-3 8 4-2 9-7 5-6-6z" fill="#7a884e"/>
        <path d="M-8-13l4 1m4 0 4-2m-10 8 5 1" stroke="${ink}" stroke-width="3"/>
        <path d="M-10-3l5 4-4 2 7 1-3 3 9 1M4-6l6 2-3 4" fill="none" stroke="#9f9f74" stroke-width="2"/>`
              : `<path d="M-12 12l-2-6-6-1V-6l9-5 4-11 13-1 5 12 8 7-1 10-6 2-1 5z"/>
        <path d="M-9-14H9v6H-9zM-11-4l5 1 4 7-10-3zm14 0h6v6L4 4z" fill="#aaa989"/>
        ${
            kind === 'Soldado'
                ? '<path d="M-13-13l2-7 6-6H6l6 5 2 8z" fill="#414f3f" stroke="#14211b" stroke-width="2"/>'
                : '<path d="M-12-20l7-5 14 3 6 6-25 1-5 5z" fill="#952e22"/>'
        }
        <path d="M-3-16H4v10h-7zM-11-12H9v2h-20z"/>
        <path d="M-19 11L21-9m-26 13 3 7M12-7l7-4" stroke="${ink}" stroke-width="5" fill="none"/>
        <path d="M-16 6l29-15" stroke="#c5c19d" stroke-width="2"/>`
      }
      <g class="${alert ? 'alert-signal' : ''}" transform="translate(22 -19)">
       <path d="${alert ? 'M-9-12H9v28H-9z' : 'M0-9L9 0 0 9-9 0z'}" stroke="${ivory}" stroke-width="2" fill="${red}"/>
       ${alert ? `<path d="M0-8V5m0 3v4" stroke="${ivory}" stroke-width="5"/>` : ''}
      </g>
    </g>`;
}

function building(s: WorldSector, visited: boolean) {
    const color = visited ? '#647364' : riskColors[s.danger];
    const roof = {
        station: '<circle cy="-13" r="9"/><path d="M0-20v7l5 2" fill="none" stroke="#202a23" stroke-width="3"/>',
        hospital: '<path d="M-4-22h8v6h6v7H4v6h-8v-6h-6v-7h6z"/>',
        pharmacy: '<path d="M-4-22h8v6h6v7H4v6h-8v-6h-6v-7h6z"/>',
        pool: '<path d="M-17-16l9 4 8-4 8 4 9-4m-34 7 9 4 8-4 8 4 9-4" fill="none" stroke="#ebe2bb" stroke-width="3"/>',
        palace: '<path d="M-18-10L0-21l18 11zM-17-8h34v3h-34z"/>',
        park: '<path d="M-11-6l6-8h-3l7-9 8 10H4l7 7z"/>',
        school: '<path d="M-14-18l12 3V-5l-12-3zm28 0L2-15V-5l12-3z"/>',
        bridge: '<path d="M-19-10h38m-32 4v-9L0-10l13-5v9" stroke="#dedbb3" stroke-width="3" fill="none"/>',
        blocks: '<path d="M-16-15h7v7h-7zm12 0h7v7h-7zm12 0h7v7H8z"/>',
        ferris: '',
        border: '',
    };
    const gate = `<path d="M-24 20v-33h7v33m33 0v-33h7v33"/><path d="M-22-7h44" stroke="${ivory}" stroke-width="9"/>
       <path d="M-22-7h44" stroke="${red}" stroke-width="9" stroke-dasharray="6 5"/><path fill="${red}" d="M-21-12v-14l25 4-23 5"/>`;
    const wheel = `<g stroke="${ink}" fill="none" stroke-width="3">
        <circle r="20" cy="-6"/><path d="M-14 20L0-6 16 20M-22 20h44M-20-6h40M0-26v40M-14-20L14 8m-28 0 28-28"/>
        ${repeat(8, (i) => `<circle transform="rotate(${45 * i} 0 -6)" cy="-26" r="4" fill="${color}" stroke-width="2"/>`)}</g>`;
    const house = `<path d="M-23-9h46v29h-46z" fill="#1f3028"/>
      <path d="M-21 0h42v15h-42z" fill="#abaf8c"/>
      <path d="M-25-1l4-17 10-1 5-6H6l5 6h10l4 17z" fill="${color}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M-19 4h8v7h-8zm12-1H7v17H-7zm18 1h8v7h-8z"/>
      <g fill="${ivory}">${roof[s.landmark]}</g>`;
    return `<g fill="${ink}">
      ${s.kind === 'border' ? gate : s.landmark === 'ferris' ? wheel : house}
      <path d="M-24 17h48v10h-48z" fill="${color}" stroke="${ink}" stroke-width="2"/>
      ${
          visited
              ? `<path d="M-6 20l5 4 8-9" fill="none" stroke="${ivory}" stroke-width="3"/>`
              : repeat(
                    s.danger + 1,
                    (i) => `<path d="M${-4 - 6 * s.danger + 12 * i} 25l4-6h6l-4 6z" fill="${ivory}"/>`,
                )
      }
    </g>`;
}

const rock = `<g stroke="#29372e" stroke-width="2.4">
    <path d="M-23 7l4-14 12-11 13 3 8 12 6-2 6 12-10 10-28 2-14-4z" fill="#526052"/>
    <path d="M-21 4l4-10 11-10 8 2-8 12-5 2zm19 2 9-15 6 8-5 11zM11 9l7-10 5 7z" fill="#a5ab8f" stroke-width="1.3"/>
    <path d="M-14 17l7-10 9 3 9 7zm12-2 3-6 8-2" fill="#364437"/>
    <path d="M-20-6l27-9m-22-4 3 20M8 5l11-25" stroke="#484237" stroke-width="3" fill="none"/></g>`;
const wreck = `<g stroke="#27332a" stroke-width="2">
    <path d="M-17-15h34v9h-34zm0 21h34v10h-34z" fill="#1c261f"/>
    <path d="M-14-19l4-4h19l5 3v40l-4 4h-21l-3-4z" fill="#826450"/>
    <path d="M-11-12h22L8-4H-8zm3 19H8l3 8h-22zM-12-5l3 1v10l-3 3zm24 0-3 1v10l3 3z" fill="#22332d"/>
    <path d="M-9-19h16M-6-2h12v7H-6zM-11 18h6m10 0h6M-6-10l6 4 1-5m-5 22 7 1" fill="none" stroke="#c3b393"/>
    <path d="M-10-18l6 4 5-4 3 4" fill="#36443a"/></g>`;

export function supply(name: string) {
    const symbol: Record<string, string> = {
        Corda: 'M-13 1a13 13 0 1 1 26 0 13 13 0 1 1-26 0zM-7 1a7 7 0 1 1 14 0 7 7 0 1 1-14 0zM-10 9l-6 6m27-7 5 8',
        Cantil: 'M-5-11v-5H5v5l7 6v16l-4 4H-8l-4-4V-5zM-12-3h24M-12 7h24',
        Morfina: 'M-9-8h18v17H-9zM0-8v-7m-6 0H6M0 9v9M4-2h5M4 3h5',
        Cafeína: 'M-12-11H8V8L4 13H-8l-4-5zM8-8h7V4H8',
        Carta: 'M-16-10h32v21h-32zM-16-10 0 2l16-12M-15 10l10-11m20 11L5-1',
        'Foto antiga': 'M-13-14h26v28h-26zM-9-10H9V6H-9zM-9 5l7-8 5 4 3-2 3 6z',
        Diário: 'M-11-13h22v27h-22zM-6-13v27M-2-6h9m-9 6h9',
        Crucifixo: 'M-4-15h8v7h9v7H4v17h-8V-1h-9v-7h9z',
        Provisões: 'M-12-10q12-7 24 0v21q-12 6-24 0zM-12-10q12 6 24 0M-12 8h24',
        Cobertor: 'M-14-9h29v18h-29zM-6-9V9M6-9V9',
    };
    const kit = name === 'Kit militar';
    const pill = ['Diazepam', 'Anfetamina', 'Antidepressivos'].includes(name);
    const capsule = `<g transform="rotate(-40)">
       <rect x="-17" y="-9" width="34" height="18" rx="9"/>
       <path d="M1-8h7a8 8 0 1 1 0 16H1z" fill="${ink}"/>
       <path d="M-11-3h6" fill="none" stroke-width="2"/>
    </g>`;
    return `<g stroke="${ink}" stroke-width="3" fill="${ivory}">
      <path d="M-22-6v-15h11m22 0h11v12m0 18v12H11m-22 0h-11V9" stroke="#fcf1bc" stroke-width="3" fill="none"/>
      ${
          pill
              ? capsule
              : symbol[name]
                ? `<path d="${symbol[name]}" fill-rule="evenodd"/>`
                : `<path d="M-6-10v-6H6v6M-16-10h32v24h-32z"/>
        <path d="M-3-7h6v6h6v6H3v6h-6V5h-6v-6h6z" stroke="none" fill="${kit ? red : ink}"/>`
      }
    </g>`;
}

type Hit = (key: string, x: number, y: number, w: number, h: number) => string;

export function boardArt(g: Game, hit: Hit) {
    const board = g.board;
    const tiles = repeat(STAGE_COLS * STAGE_ROWS, (i) => {
        const tile = { col: i % STAGE_COLS, row: Math.floor(i / STAGE_COLS) };
        const obstacle = g.objects.find((p) => same(p, tile));
        const enemy = board.enemies.find((p) => same(p, tile));
        const npc = board.npc;
        const loot = board.loot.find((p) => same(p, tile));
        let art = '';
        if (same(g, tile)) art = player(g.facing, g.steps);
        else if (enemy) art = threat(enemy.kind, g.steps, enemy.alerted);
        else if (npc && same(npc, tile)) art = survivor(npc.portrait === 'scarf');
        else if (loot) art = supply(loot.item.name);
        else if (same(board.site, tile)) art = building(g.sector, g.explored.has(g.sector.id));
        else if (obstacle) {
            const angle = ((i * 13) % 35) - 17;
            art =
                obstacle.kind === 'tree'
                    ? '<use href="#spruce" transform="translate(0 24) scale(.68)"/>'
                    : obstacle.kind === 'car'
                      ? `<g transform="rotate(${angle})">${wreck}</g>`
                      : `<g transform="scale(${i % 2 ? 1 : -1} 1)">${rock}</g>`;
        }
        // Keep supplies and unsearched locations legible when another segment shares the square.
        if (loot && (enemy || (npc && same(npc, tile))))
            art += `<g transform="translate(-17 15) scale(.57)">${supply(loot.item.name)}</g>`;
        if ((enemy || loot) && same(tile, board.site))
            art += `<path d="M-28-16l9-10 9 10v9h-18z" fill="${riskColors[g.sector.danger]}" stroke="${ivory}" stroke-width="2"/>`;
        return `<g transform="${atCell(tile)}">${art ? shadow + art : ''}${hit('cell' + i, -cellSize / 2, -cellSize / 2, cellSize, cellSize)}</g>`;
    });
    const route = (dir: Direction, x: number, y: number) =>
        g.sector.exits[dir]
            ? `<g transform="translate(${x} ${y})">
          <path d="M-22-19h44v38h-44z" stroke="#babc9c" stroke-width="2.5" fill="#233029"/>
          <path transform="rotate(${bearings[dir]})" d="M-14 0 0-14 14 0H5v12H-5V0z" fill="#dedcbb"/>
          ${hit(dir, -32, -30, 64, 60)}
        </g>`
            : '';
    return tiles + route('n', 35, 113) + route('w', 35, 290) + route('e', 765, 290) + route('s', 765, 467);
}
