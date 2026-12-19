import { Game, crossingMinimum, solitude } from '../Game';
import { WORLD_SECTORS, WORLD_COLS, WORLD_ROWS, sectorCode, BORDER_CODE } from './WorldMap';
import { print, repeat } from './Print';
import { ink, glass, digits, explorer, bagIcon } from './Segments';

import { portrait } from './Portrait';
import { mapSymbol, paperMap } from './Atlas';
import { terrain } from './Terrain';
import { boardArt, supply } from './BoardArt';
import { riskColors, riskLabels } from './Tactics';

const text = (x: number, y: number, s: string, size = 30, anchor = 'middle', fill = ink, max = 760) => {
    const label = s.toUpperCase();
    const width = label.length * size * 0.62;
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" ${width > max ? 'textLength="' + max + '" lengthAdjust="spacingAndGlyphs"' : ''}>${label}</text>`;
};
const paper = '#d7d9b8';
function wrap(message: string, limit: number) {
    const lines: string[] = [];
    let line = '';
    for (const word of message.split(' ')) {
        if (line && line.length + word.length + 1 > limit) {
            lines.push(line);
            line = '';
        }
        line += (line ? ' ' : '') + word;
    }
    if (line) lines.push(line);
    return lines;
}
function panorama(x: number, y: number, width: number, height: number) {
    return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 78 800 220" preserveAspectRatio="xMidYMid slice" overflow="hidden" aria-hidden="true">
        <use href="#print"/>
    </svg><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="none" stroke="${ink}" stroke-width="4"/>`;
}
const hitBox = (key: string, x: number, y: number, w: number, h: number) =>
    `<rect data-hit="${key}" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;

export class LcdRenderer {
    private sectorId = '';
    private ground: SVGGElement;
    private panel: SVGGElement;
    private backing: SVGGElement;
    constructor(
        private root: HTMLElement,
        private game: Game,
    ) {
        root.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 584">
        <defs><filter id="shade" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">
        <feDropShadow dx="1.7" dy="3" stdDeviation="1.35" flood-color="#2b3025" flood-opacity=".24" result="shadow"/><feComposite in="shadow" in2="SourceAlpha" operator="out"/></filter>
        <filter id="outline" x="-15%" y="-15%" width="130%" height="130%">
         <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="edge"/>
         <feFlood flood-color="${glass}" flood-opacity=".94"/>
         <feComposite in2="edge" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter><g id="print"></g></defs>
        <g id="terrain"></g><g id="electrodes" fill="${ink}"></g></svg>`;
        this.ground = root.querySelector('#terrain')!;
        this.backing = root.querySelector('#print')!;
        this.panel = root.querySelector('#electrodes')!;
    }
    private minimap() {
        const g = this.game;
        const tiles = WORLD_SECTORS.map((sector) => {
            const current = sector.id === g.sector.id;
            const visited = g.visited.has(sector.id);
            const destination = sector.kind === 'border';
            return `<g transform="translate(${652 + sector.x * 13} ${12 + sector.y * 9})">
              <rect width="11" height="7.5" rx="1" fill="${current ? ink : destination ? '#b66547' : visited ? '#687464' : '#a3b09a'}" stroke="${ink}" stroke-width=".8"/>
              ${destination ? `<path d="M3 6V1l6 1.5-6 1.5" fill="${current ? glass : '#862f2a'}" stroke="${current ? glass : '#862f2a'}" stroke-width="1.3"/>` : ''}
              ${current && !destination ? `<circle cx="5.5" cy="3.8" r="2.8" fill="${glass}"/>` : ''}
            </g>`;
        }).join('');
        return `<g role="img" aria-label="Minimapa. Você em ${g.location}. Fronteira em ${BORDER_CODE}.">
            <rect x="616" y="8" width="162" height="61" rx="2" fill="#b4bda4" stroke="${ink}" stroke-width="1.8"/>
            <path d="M632 18l9 12h-18z" fill="${ink}"/>
            ${text(632, 51, 'N', 16)}
            ${tiles}
            ${g.page === 'world' ? hitBox('map', 615, 0, 170, 74) : ''}
        </g>`;
    }
    private hud() {
        const g = this.game;
        const count = g.bag.length;
        return `<g>
        <path d="M17 10H135V65H17z" fill="none" stroke="#746140" stroke-width="1.6"/>
        <g class="readout">${digits(g.time, 27, 19, 0.72)}</g>
        <path d="M139 14v48m252-48v48m107-48v48" stroke="${ink}" stroke-opacity=".55" stroke-width="2"/>
        ${text(227, 19, 'Sanidade', 15)}
        <path fill-rule="evenodd" d="M151 47l-2-11 6-12 10-5 12 4 4 9 6 8-5 2v8h-11v7h-15v-8zM156 35l9 9 11-10-5-5-6 6-5-5z" fill="${g.sanity <= 30 ? '#8e3424' : ink}"/>
        ${repeat(10, (i) => `<path opacity="${g.sanity > i * 10 ? 1 : 0.1}" d="M${191 + i * 12} 53l4-29h8l-4 29z"/>`)}
        ${digits(String(g.sanity).padStart(3, ' '), 319, 22, 0.635)}
        ${text(418, 47, 'DIA', 22)}${digits('0' + g.day, 443, 22, 0.63)}
        <g transform="translate(529 55)">${bagIcon}</g>${count > 99 ? digits(String(count), 551, 22, 0.6) : digits(String(count).padStart(2, '0'), 561, 22, 0.63)}
        <path d="M0 74H800" stroke="#763e28" stroke-width="3"/>
        <path d="M0 79H800" stroke="#453b23" stroke-width="1.5"/>
        ${hitBox('bag', 501, 0, 108, 74)}${this.minimap()}
        </g>`;
    }
    private stage() {
        const g = this.game;
        const destination = WORLD_SECTORS.find((s) => s.kind === 'border')!;
        const bearing = g.sector.y > 0 ? '↑' : g.sector.x < destination.x ? '→' : '←';
        const hint = g.target ? 'A · ' + g.target.label : g.message ||
            (g.sector.kind === 'border' ? 'Vá até a bandeira' : 'Fronteira / ' + BORDER_CODE + ' ' + bearing);
        return `${boardArt(g, hitBox)}
        <path d="M0 502h800" stroke="#763e28" stroke-width="3"/>
        <path d="M0 507h800M358 518v51" stroke="#453b23" stroke-width="1.6"/>
        <rect x="20" y="521" width="67" height="45" rx="5" fill="#813e2a"/>
        ${text(54, 555, g.location, 33, 'middle', '#eee1b8')}
        ${text(102, 555, g.sector.shortName, 34, 'start', ink, 230)}
        <path d="M376 528h8l-11 33h-8zm12 0h4l-11 33h-4z" fill="${riskColors[g.sector.danger]}"/>
        ${text(589, 555, hint, 32, 'middle', ink, 362)}
        ${hitBox('map', 0, 507, 350, 77)}${hitBox(g.target ? 'a' : 'b', 351, 507, 449, 77)}`;
    }
    private title(name: string, sub = '') {
        return `<path d="M36 109h94v8H36zm0 15h72v6H36zm634-15h94v8h-94zm22 15h72v6h-72z" fill="#47584a"/>
            ${text(400, 138, name, 43, 'middle', ink, 510)}
            ${sub ? text(400, 188, sub, 31, 'middle', ink, 710) : ''}`;
    }
    private rows(y: number, height: number, start = 0, limit = 5) {
        const g = this.game;
        return g.actions
            .slice(start, start + limit)
            .map((label, i) => {
                const index = i + start;
                const focus = index === g.cursor;
                const color = focus ? paper : ink;
                const item = g.page === 'bag' ? g.bag[index] : undefined;
                const detail = !item ? '' : item.recalled ? 'Recordado' : 'Recordar +5';
                return `<g transform="translate(0 ${y + i * height})">
            <path d="M35 1h730v${height - 5}H35z" fill="${ink}" opacity="${focus ? 1 : 0.085}"/>
            ${focus ? `<path d="M35 1h9v${height - 5}h-9z" fill="#ac4330"/>` : ''}
            ${focus ? `<path d="M61 ${height / 2 - 14}l17 12-17 12z" fill="${glass}"/>` : ''}
            ${item ? `<g transform="translate(112 ${height / 2 - 2}) scale(.86)">${supply(item.name, focus)}</g>` : ''}
            ${text(item ? 150 : 98, height / 2 + 8, label, 32, 'start', color, detail ? 328 : 632)}
            ${detail ? text(730, height / 2 + 8, detail, 26, 'end', color, 246) : ''}
            ${hitBox('row' + index, 35, 0, 730, height)}
            </g>`;
            })
            .join('');
    }
    private map() {
        const g = this.game;
        const focus = WORLD_SECTORS[g.cursor];
        const description =
            focus.id === g.sector.id
                ? 'Você'
                : focus.kind === 'border'
                  ? 'Destino'
                  : g.explored.has(focus.id)
                    ? 'Explorado'
                    : riskLabels[focus.danger];
        const cells = WORLD_SECTORS.map(
            (s, i) => `<g transform="translate(${s.x * 79} ${s.y * 52})">
            ${mapSymbol(s, s.id === g.sector.id, g.visited.has(s.id), g.cursor === i, g.explored.has(s.id))}
            ${hitBox('pin' + i, 0, 0, 79, 52)}
            </g>`,
        ).join('');
        return `<g transform="translate(60 122)">
            ${paperMap}
            ${text(-25, -10, 'N', 24)}
            ${repeat(WORLD_COLS, (i) => text(39 + i * 79, -10, String.fromCharCode(65 + i), 26))}
            ${repeat(WORLD_ROWS, (i) => text(-25, 35 + i * 52, String(1 + i), 26))}
            ${cells}
            </g>
        <path d="M26 447h76v44H26z"/>
        ${text(64, 481, sectorCode(focus), 32, 'middle', paper)}
        ${text(119, 480, focus.name + ' / ' + description, 31, 'start', ink, 652)}`;
    }
    private encounter() {
        const g = this.game;
        const npc = g.npc;
        const border = g.atBorder;
        const ready = g.sanity >= crossingMinimum;
        const isObject = g.examiningObject;
        const title = border ? 'Fronteira norte' : g.scene!.name;
        const prompt = border
            ? ready
                ? 'Do outro lado, alguém abre as cortinas. Que vida quero começar naquela rua?'
                : 'Ainda não consigo imaginar um amanhã lá. Posso voltar, conversar ou abrir a bolsa.'
            : g.response || g.scene!.prompt;
        const status = border ? 'Sanidade ' + g.sanity + ' / mínimo ' + crossingMinimum : g.effect;
        const x = npc ? 242 : 40;
        const width = npc ? 520 : 720;
        let art = '';
        if (npc) art = portrait(npc);
        else if (isObject) {
            art = `<g transform="translate(82 129) scale(1.62)">${supply(title)}</g>`;
        } else art = panorama(36, 96, 170, 68);
        const titleX = npc ? 242 : isObject ? 140 : 224;
        return art +
            text(titleX, 143, title, 39, 'start', ink, 754 - titleX) +
            wrap(prompt, npc ? 32 : 45)
                .map((row, i) => text(x, 199 + i * 34, row, 28, 'start', ink, width)).join('') +
            (status ? text(400, g.actions.length === 1 ? 353 : 303, status, 31, 'middle', g.sanity <= 30 ? riskColors[2] : ink) : '') +
            this.rows(status && g.actions.length === 1 ? 389 : 324, 58);
    }

    private overlay() {
        const g = this.game;
        let content = '',
            primary = 'Confirmar',
            secondary = 'Voltar';
        switch (g.page) {
            case 'event':
            case 'dialogue':
                content = this.encounter();
                primary = g.response ? 'Continuar' : 'Escolher';
                secondary = g.response ? '' : 'Voltar';
                break;
            case 'menu':
                content = this.title('Dmytro / Menu') + this.rows(161, 66);
                break;
            case 'map':
                primary = 'Fechar';
                secondary = '';
                content = this.map();
                break;
            case 'log':
                content = this.title('Diário  /  Dmytro', 'Registro ' + (g.cursor + 1) + ' de ' + g.log.length);
                content += g.log
                    .slice(g.cursor, g.cursor + 5)
                    .map(
                        (s, i) => `<g transform="translate(35 ${208 + i * 56})">
                        <path d="M0 0h121v48H0z" fill="${i === 0 ? ink : '#475448'}"/>
                        ${text(60, 34, s.slice(0, 5), 29, 'middle', paper)}
                        ${text(139, 34, s.slice(7), 27, 'start', ink, 589)}
                        <path d="M130 49H730" stroke="${ink}" opacity=".37" stroke-width="2"/>
                    </g>`,
                    )
                    .join('');
                primary = 'Fechar';
                secondary = '';
                break;
            case 'bag':
                content = this.title(
                    'Lembranças', g.message || 'Cada lembrança ajuda uma vez',
                );
                if (g.bag.length) {
                    content += this.rows(
                        206,
                        58,
                        Math.min(Math.max(0, g.cursor - 2), Math.max(0, g.bag.length - 5)),
                    );
                    if (g.bag.length > 5) content += text(712, 185, g.cursor + 1 + '/' + g.bag.length, 23);
                } else {
                    content +=
                        `<g transform="translate(400 348) scale(3)">${bagIcon}</g>` +
                        text(400, 425, 'Bolsa vazia');
                    primary = 'Fechar';
                    secondary = '';
                }
                break;
            case 'item': {
                const item = g.selectedItem;
                content = `<path d="M35 110h186v186H35z" fill="${paper}" stroke="${ink}" stroke-width="4"/>
                   <g transform="translate(128 203) scale(3.32)">${supply(item.name)}</g>
                   ${text(249, 147, item.name, 37, 'start', ink, 514)}
                   ${wrap(item.text, 32).map((line, i) => text(249, 188 + i * 32, line, 27, 'start', ink, 514)).join('')}
                   ${text(249, 295, g.message || (item.recalled ? 'Já recordei' : '+5 de sanidade'), 26, 'start', ink, 514)}
                   ${this.rows(327, 77)}`;
                break;
            }
            case 'help':
                content =
                    this.title('Uma vida ao norte') +
                    [
                        'Cruze em ' + BORDER_CODE + ' com ' + crossingMinimum + ' de sanidade ou mais.',
                        'A solidão custa ' + solitude + ' por setor novo.',
                        'Voltar ao que conhece não custa nada.',
                        'Pise nos símbolos e ouça as pessoas.',
                        'As escolhas mudam sua sanidade.',
                        'Na bolsa, recorde cada objeto uma vez.',
                    ]
                        .map((s, i) => text(400, 199 + 54 * i, s, 29))
                        .join('');
                primary = 'Fechar';
                break;
            case 'reset':
                content = this.title('Reiniciar?', 'Você perderá a jornada atual.') + this.rows(271, 84);
                break;
            case 'gameOver':
                content =
                    this.title(g.victory ? 'Do outro lado' : 'Hoje eu fico', g.ending) +
                    panorama(35, 208, 730, 188) +
                    `<g transform="translate(414 391) scale(1.27)" filter="url(#outline)">${explorer(g.victory ? 0 : 2)}</g>` +
                    text(
                        400,
                        460,
                        'Sanidade ' +
                            g.sanity +
                            ' / ' +
                            g.visited.size +
                            (g.visited.size === 1 ? ' setor' : ' setores') +
                            ' / ' +
                            (g.explored.size + g.conversations.size + g.bag.length) +
                            (g.explored.size + g.conversations.size + g.bag.length === 1 ? ' encontro' : ' encontros'),
                        32,
                    );
                primary = 'Jogar de novo';
                secondary = '';
                break;
        }
        const a = primary ? 'A   ' + primary : 'Aguarde';
        return (
            content +
            `<path d="M0 503h800v81H0z"/>
            ${secondary ? text(196, 556, 'B   ' + secondary, 32, 'middle', paper) + '<path d="M411 514l-22 57" stroke="#7b866e" stroke-width="4"/>' + hitBox('b', 0, 506, 395, 78) : ''}
            ${text(secondary ? 592 : 400, 556, a, 33, 'middle', paper)}
            ${hitBox('a', secondary ? 396 : 0, 506, secondary ? 404 : 800, 78)}`
        );
    }
    render() {
        const g = this.game;
        if (g.sector.id !== this.sectorId) {
            this.backing.innerHTML = print(g.sector);
            this.ground.innerHTML = terrain(g.sector);
            this.sectorId = g.sector.id;
        }
        this.ground.style.display = g.page === 'world' ? '' : 'none';
        const hour = g.hour % 24;
        this.ground.setAttribute(
            'class',
            hour >= 19 || hour < 6 ? 'night' : hour >= 17 || hour < 8 ? 'dusk' : 'day',
        );

        this.panel.innerHTML =
            this.hud() +
            (g.page === 'world' ? this.stage() : '<use href="#print" opacity=".055"/>' + this.overlay());
        this.root.setAttribute(
            'aria-label',
            [
                g.sector.name,
                'Sanidade ' + g.sanity,
                ...Array.from(this.panel.querySelectorAll('text'), (t) => t.textContent),
            ].join('. '),
        );
    }
}
