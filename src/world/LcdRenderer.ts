import { Game, rollDuration } from '../Game';
import { WORLD_SECTORS, WORLD_COLS, WORLD_ROWS, sectorCode, BORDER_CODE } from './WorldMap';
import { print, repeat } from './Print';
import { ink, glass, digits, explorer, bagIcon, die } from './Segments';

import { portrait, adversary } from './Portrait';
import { mapSymbol, paperMap } from './Atlas';
import { searchRewards } from '../seeds/ItemSeeds';
import { rope, food, ropeSites } from './Crossing';
import { terrain } from './Terrain';
import { boardArt, supply } from './BoardArt';
import { riskColors, riskLabels } from './Tactics';

const text = (x: number, y: number, s: string, size = 30, anchor = 'middle', fill = ink, max = 760) => {
    const label = s.toUpperCase();
    const width = label.length * size * 0.62;
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" ${width > max ? 'textLength="' + max + '" lengthAdjust="spacingAndGlyphs"' : ''}>${label}</text>`;
};
const line = (y: number) => `<path d="M21 ${y}H779" stroke="${ink}" stroke-width="3"/>`;
const marker = (x: number, y: number, rotation = 0) =>
    `<path transform="translate(${x} ${y}) rotate(${rotation})" stroke="${glass}" stroke-width="3" stroke-linejoin="round" d="M0-14l18 22H-18z"/>`;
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
        const count = g.bag.reduce((n, item) => n + item.amount, 0);
        return `<g>
        ${digits(g.time, 26, 21, 0.7)}
        <path d="M139 14v48m252-48v48m107-48v48" stroke="${ink}" stroke-opacity=".55" stroke-width="2"/>
        <path d="M168 55l-17-18q-6-9 3-15 7-4 14 5 7-9 14-5 9 6 3 15z" fill="${g.sanity <= 30 ? '#8e3424' : ink}"/>
        ${repeat(10, (i) => `<path opacity="${g.sanity > i * 10 ? 1 : 0.1}" d="M${191 + i * 12} 53l4-29h8l-4 29z"/>`)}
        ${digits(String(g.sanity).padStart(3, ' '), 319, 22, 0.635)}
        ${text(418, 47, 'DIA', 22)}${digits('0' + g.day, 443, 22, 0.63)}
        <g transform="translate(529 55)">${bagIcon}</g>${count > 99 ? digits(String(count), 551, 22, 0.6) : digits(String(count).padStart(2, '0'), 561, 22, 0.63)}
        <path d="M0 73H800v7H0z"/>
        ${hitBox('bag', 501, 0, 108, 74)}${this.minimap()}
        </g>`;
    }
    private stage() {
        const g = this.game;
        const destination = WORLD_SECTORS.find((s) => s.kind === 'border')!;
        const bearing = g.sector.y > 0 ? '↑' : g.sector.x < destination.x ? '→' : '←';
        const alert = g.board.enemies.some((e) => e.alerted);
        const hint = g.target
            ? 'A · ' + g.target.label
            : g.message ||
              (alert
                  ? '! Perseguição'
                  : g.sector.kind === 'border'
                    ? 'Pise na cancela'
                    : 'Fronteira / ' + BORDER_CODE + ' ' + bearing);
        return `${boardArt(g, hitBox)}
        <path d="M0 500h800v6H0zM0 505h362l-27 79H0z"/>
        <path d="M20 521h67v46H20z" fill="#c4caae"/>
        ${text(54, 555, g.location, 33)}
        ${text(102, 555, g.sector.shortName, 34, 'start', '#d3d8be', 228)}
        <path d="M366 514h9l-21 62h-9zm14 0h5l-21 62h-5z" fill="${riskColors[g.sector.danger]}"/>
        ${text(580, 555, hint, 32, 'middle', alert && !g.message && !g.target ? riskColors[2] : ink, 385)}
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
                const detail = item
                    ? item.recovery
                        ? '+' + item.recovery + ' sanidade'
                        : (item.status?.name ?? 'Travessia')
                    : '';
                return `<g transform="translate(0 ${y + i * height})">
            <path d="M35 1h730v${height - 5}H35z" fill="${ink}" opacity="${focus ? 1 : 0.085}"/>
            ${focus ? `<path d="M35 1h9v${height - 5}h-9z" fill="#ac4330"/>` : ''}
            ${focus ? `<path d="M61 ${height / 2 - 14}l17 12-17 12z" fill="${glass}"/>` : ''}
            ${item ? `<g transform="translate(112 ${height / 2 - 2}) scale(.86)">${supply(item.name)}</g>` : ''}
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
        const hasRope = (id: string) =>
            ropeSites.includes(id) && (g.boards.get(id)?.loot.some((drop) => drop.item.name === rope) ?? true);
        const cells = WORLD_SECTORS.map(
            (s, i) => `<g transform="translate(${s.x * 79} ${s.y * 52})">
            ${mapSymbol(s, s.id === g.sector.id, g.visited.has(s.id), g.cursor === i, g.explored.has(s.id))}
            ${hasRope(s.id) ? `<g transform="translate(63 15) scale(.48)">${supply(rope)}</g>` : ''}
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
        ${text(119, 480, focus.name + ' / ' + description + (hasRope(focus.id) ? ' · Corda' : ''), 31, 'start', ink, 652)}`;
    }
    private dice() {
        const g = this.game;
        const value = g.roll;
        const { text: description, delta } = g.rollEffect;
        const fatal = g.sanity + delta <= 0;
        const won = g.rollSucceeded;
        const result = !value ? 'Rolando...' : fatal ? 'Fatal' : won ? 'Sucesso' : 'Falha';
        const diff = Math.min(100 - g.sanity, Math.max(-g.sanity, delta));
        const effect = description + (diff ? (diff > 0 ? ' +' : ' ') + diff : '');
        const title =
            g.test === 'fight'
                ? 'Combate / ' + g.opponent?.kind
                : g.test === 'search'
                  ? 'Busca / ' + g.sector.name
                  : g.sector.name;
        return `${text(400, 129, title, 38)}
        ${line(146)}
        ${text(214, 187, 'Mínimo', 28)}${text(582, 187, 'Seu dado', 28)}
        <use href="#dice" filter="url(#shade)"/><g id="dice">
        ${die(g.threshold, 214, 287, 0.78)}
        ${marker(380, 288, 90)}${marker(412, 288, 90)}
        ${die(g.dieFace, 582, 287, 0.92, true)}</g>
        ${repeat(16, (i) => `<path opacity="${i < (1 - g.remaining / rollDuration) * 16 ? 1 : 0.12}" d="M${35 + i * 46} 405l6-16h39l-6 16z"/>`)}
        <path d="M35 422h260l-18 59H35z" fill="${!value ? ink : riskColors[won ? 0 : 2]}"/>
        ${text(158, 464, result, 36, 'middle', paper)}
        ${text(314, 461, effect || 'Iguale ou supere o mínimo', 31, 'start', ink, 450)}`;
    }
    private dialogue() {
        const { npc, reply } = this.game.conversation!;
        const response = reply === undefined ? undefined : npc.replies[reply];
        const message =
            response?.outcome === 'gift' && this.game.gifts.has(npc.name)
                ? 'Espero que os suprimentos ajudem na travessia.'
                : (response?.text ?? npc.greeting);
        return (
            portrait(npc) +
            `<path d="M240 100h526v57H240z"/>` +
            text(259, 143, npc.name, 41, 'start', paper) +
            `<path d="M700 114h44v23h-18l-11 10v-10h-15z" fill="${paper}"/><path d="M708 126h30" stroke="${ink}" stroke-width="5" stroke-dasharray="6 5"/>` +
            wrap(message, 32)
                .map((row, i) => text(242, 193 + i * 34, row, 28, 'start', ink, 524))
                .join('') +
            this.rows(324, 58)
        );
    }
    private crossing() {
        const g = this.game;
        const options = g.crossings
            .map((route, index) => {
                const focus = g.cursor === index;
                const color = focus ? paper : ink;
                const cost = (x: number, amount: number) => {
                    const fatal = amount >= g.sanity;
                    return text(
                        x,
                        52,
                        fatal ? 'Fatal' : amount ? '−' + amount : '0',
                        fatal ? 28 : 34,
                        'middle',
                        fatal ? (focus ? '#ffac83' : riskColors[2]) : color,
                        108,
                    );
                };
                return `<g transform="translate(0 ${263 + index * 87})">
                <path d="M35 0h730v81H35z" fill="${ink}" opacity="${focus ? 1 : 0.085}"/>
                ${focus ? `<path d="M35 0h9v81h-9z" fill="#ac4330"/><path d="M55 27l15 13-15 13z" fill="${paper}"/>` : ''}
                ${text(82, 34, g.actions[index], 31, 'start', color, 302)}
                ${text(82, 66, route.prepared ? 'Usa ' + route.equipment + ' ×1' : 'Sem ' + route.equipment, 26, 'start', color, 302)}
                ${cost(452, route.successCost)}${cost(578, route.failureCost)}${cost(703, route.criticalCost)}
                ${hitBox('row' + index, 35, 0, 730, 86)}
            </g>`;
            })
            .join('');
        return (
            panorama(35, 99, 295, 117) +
            text(357, 139, g.sector.name, 40, 'start', ink, 410) +
            text(357, 181, 'Perda de sanidade', 30, 'start') +
            text(357, 213, 'Dado 1 é falha crítica', 25, 'start', ink, 410) +
            text(82, 251, 'Rota / mínimo', 26, 'start') +
            text(452, 251, 'Acerto', 25) +
            text(578, 251, 'Falha', 25) +
            text(703, 251, 'Dado 1', 25) +
            options +
            this.rows(437, 60, 2)
        );
    }

    private event() {
        const g = this.game;
        if (g.sector.kind === 'border') return this.crossing();
        const danger = g.sector.danger;
        const reward = searchRewards[danger];
        const label =
            danger + 1 + '/6 inimigo · ' + (danger === 1 ? 'Estojo' : reward.name) + ' +' + reward.recovery;
        const scene =
            panorama(35, 99, 365, 166) +
            text(424, 143, g.sector.name, 40, 'start', ink, 340) +
            `<path d="M424 155h342" stroke="${ink}" stroke-width="3"/>` +
            wrap(g.event?.text || g.sector.subtitle, 21)
                .map((row, i) => text(424, 189 + i * 32, row, 27, 'start', ink, 338))
                .join('');
        return (
            scene +
            `<path d="M35 283h272l-19 51H35z" fill="${riskColors[danger]}"/>
           ${text(164, 318, g.risk, 30, 'middle', paper, 220)}
           ${text(316, 317, label, 28, 'start', ink, 446)}` +
            this.rows(350, 69)
        );
    }
    private combat() {
        const { opponent, threshold } = this.game;
        return (
            adversary(opponent!.kind) +
            `<path d="M382 104h384v62H382z" fill="${riskColors[2]}"/>
            ${text(574, 150, 'Combate', 43, 'middle', paper)}
            ${text(574, 209, opponent!.kind, 36)}
            ${die(threshold, 574, 320, 0.88)}
            <path d="M397 318h58m238 0h58" stroke="${ink}" stroke-width="4" stroke-dasharray="8 5"/>
            ${text(574, 459, 'Mínimo  ' + threshold + ' / 6', 34)}`
        );
    }
    private overlay() {
        const g = this.game;
        let content = '',
            primary = 'Confirmar',
            secondary = 'Voltar';
        switch (g.page) {
            case 'event':
                content = this.event();
                primary = g.actions[g.cursor] === 'Sair' ? 'Sair' : 'Jogar dado';
                break;
            case 'dialogue': {
                content = this.dialogue();
                const { npc, reply } = g.conversation!;
                const outcome = reply === undefined ? undefined : npc.replies[reply].outcome;
                if (outcome === 'rob' || outcome === 'fight') secondary = '';
                break;
            }
            case 'combat':
                content = this.combat();
                primary = 'Jogar dado';
                secondary = '';
                break;
            case 'skillCheck':
                primary = g.roll ? 'Seguir' : '';
                secondary = '';
                content = this.dice();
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
                    'Bolsa  /  Dmytro',
                    g.message ||
                        (g.status
                            ? g.status.name + ' / −' + g.status.healthPerHour + ' por setor novo'
                            : 'Sem aflições'),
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
                const effect = item.recovery
                    ? 'Recupera ' + item.recovery + ' de sanidade'
                    : item.status
                      ? 'Alivia / ' + item.status.name
                      : 'Protege ao cruzar o gelo';
                const hint =
                    item.name === rope
                        ? 'Uso automático no gelo'
                        : item.name === food
                          ? 'Reserve 1 para esperar a ronda'
                          : 'Estado / ' + (g.status?.name || 'Sem aflições');
                content = `<path d="M35 110h186v186H35z" fill="#71806f" stroke="${ink}" stroke-width="4"/>
                   <g transform="translate(128 203) scale(3.32)">${supply(item.name)}</g>
                   ${text(249, 159, item.name, 40, 'start', ink, 514)}
                   <path d="M249 175h515" stroke="${ink}" stroke-width="3"/>
                   ${text(249, 216, effect, 30, 'start', ink, 514)}
                   ${text(249, 270, g.message || hint, 28, 'start', g.message ? riskColors[2] : ink, 514)}
                   ${this.rows(327, 77)}`;
                break;
            }
            case 'help':
                content =
                    this.title('Como jogar') +
                    [
                        'Cruze a fronteira ao norte em ' + BORDER_CODE + '.',
                        'Ande sobre itens e entradas dos locais.',
                        'A ou Enter para agir. B para voltar.',
                        'Cada passo dá um turno ao inimigo.',
                        '! Indica que você foi detectado.',
                        'Corda em D5 e F3. Guarde provisões.',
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
                    this.title(g.victory ? 'Do outro lado' : 'Fim da jornada', g.ending) +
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
                            g.explored.size +
                            (g.explored.size === 1 ? ' encontro' : ' encontros'),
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
