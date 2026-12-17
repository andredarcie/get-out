import { Game, rollDuration } from '../Game';
import { STAGE_COLS, STAGE_ROWS, WORLD_SECTORS, WORLD_COLS } from './WorldMap';
import { print, repeat } from './Print';
import { ink, digits, explorer, prop, bagIcon, die } from './Segments';

const glass = '#c8ceaa';
const text = (x: number, y: number, s: string, size = 30, anchor = 'middle', fill = ink, max = 760) => {
    const label = s.toUpperCase();
    const width = label.length * size * 0.62;
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" ${width > max ? 'textLength="' + max + '" lengthAdjust="spacingAndGlyphs"' : ''}>${label}</text>`;
};
const line = (y: number) => `<path d="M21 ${y}H779" stroke="${ink}" stroke-width="3"/>`;
const xAt = (c: number) => 112 + c * 144;
const yAt = (r: number) => 324 + r * 81;
const marker = (x: number, y: number, rotation = 0) =>
    `<path transform="translate(${x} ${y}) rotate(${rotation})" stroke="${glass}" stroke-width="3" stroke-linejoin="round" d="M0-14l18 22H-18z"/>`;
const half = (s: string) => text(400, 556, s, 33);
const hitBox = (key: string, x: number, y: number, w: number, h: number) =>
    `<rect data-hit="${key}" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;

export class LcdRenderer {
    private sectorId = '';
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
        </filter></defs>
        <g id="print"></g><g id="electrodes" fill="${ink}"></g></svg>`;
        this.backing = root.querySelector('#print')!;
        this.panel = root.querySelector('#electrodes')!;
    }
    private hud() {
        const g = this.game;
        const count = g.bag.reduce((n, item) => n + item.amount, 0);
        return `<g>
        ${digits(g.time, 34, 18, 0.87)}
        <path d="M206 54L187 35Q179 16 198 20L206 26Q225 9 229 30Q229 36 206 54"/>
        ${repeat(10, (i) => `<path opacity="${g.sanity > i * 10 ? 1 : 0.1}" d="M${241 + i * 17} 52l4-28h13l-4 28z"/>`)}
        ${digits(String(g.sanity).padStart(3, ' '), 429, 22, 0.68)}
        ${text(548, 48, 'DIA', 24)}${digits('0' + g.day, 579, 22, 0.68)}
        <g transform="translate(682 54)">${bagIcon}</g>${digits(String(count).padStart(2, '0'), 719, 22, 0.68)}
        ${line(75)}${hitBox('bag', 642, 0, 158, 74)}
        </g>`;
    }
    private stage(tick: number) {
        const g = this.game;
        const { exits } = g.sector;
        const objects = g.objects;
        const target = g.target;
        const facing = g.facing;
        const cells = repeat(STAGE_ROWS * STAGE_COLS, (i) => {
            const c = i % STAGE_COLS,
                r = Math.floor(i / STAGE_COLS);
            const x = xAt(c),
                y = yAt(r);
            const stacked = c === g.col && g.row === r && objects.some((o) => o.col === c && o.row === r - 1);
            const k = stacked ? 0.66 : 0.75 + r * 0.12;
            const o = objects.find((obj) => obj.col === c && obj.row === r);
            const player = g.col === c && g.row === r;
            const above = g.col === c && g.row < r;
            const indicator = above ? marker(78, -51, -90) : marker(0, -111 - (tick % 2) * 6, 180);
            let shape = '';
            if (player) {
                shape = `<g transform="scale(${facing} 1)"><use href="#survivor" filter="url(#outline)"/><g id="survivor">${explorer(g.steps % 2)}</g></g>`;
            } else if (o) {
                const flag = g.isEvent(o) && o.kind !== 'event';
                const symbol = prop(o.kind, o.id === 'outpost-sign');
                shape = `${symbol}${flag ? text(0, -80, '!', 33) : ''}`;
            } else {
                shape = `<g opacity=".025" transform="scale(${c < 2 ? 1 : -1} 1)">${explorer((c + r) % 2)}</g>`;
            }
            return `<g transform="translate(${x} ${y}) scale(${k})">
            ${o || player ? '<ellipse rx="43" ry="4" cy="3" opacity=".24"/>' : ''}
            ${shape}${o && target === o ? indicator : ''}</g>`;
        });
        const arrows =
            (exits.n ? marker(400, 94) : '') +
            (exits.e ? marker(771, 370, 90) : '') +
            (exits.w ? marker(29, 370, -90) : '') +
            (exits.s ? marker(473, 486, 180) : '');
        const birds = repeat(
            3,
            (i) =>
                `<path transform="translate(${(g.sector.landmark === 'ferris' ? 222 : 513) + i * 27} ${107 - (i % 2) * 12})" fill="none" stroke="${ink}" stroke-width="3" d="${(tick + i) % 2 ? 'M-12-5Q-4-5 0 2Q5-6 12-6' : 'M-12 0Q-4-4 0 0Q6-4 12 0'}"/>`,
        );
        const direction = g.sector.y ? '↑' : g.sector.x < 2 ? '→' : '←';
        const hint =
            g.message ||
            (target
                ? 'A  ' + target.label
                : g.status
                  ? g.status.name + '  /  Bolsa'
                  : g.sector.kind === 'border'
                    ? 'Vá até a cancela'
                    : 'Fronteira / C1 ' + direction);
        return `<use href="#active" filter="url(#shade)"/><g id="active">${birds}${cells}${arrows}</g>
        ${repeat(15, (i) => hitBox('cell' + i, xAt(i % 5) - 72, yAt(Math.floor(i / 5)) - 75, 144, 81))}
        ${hitBox('n', 346, 77, 110, 120)}${hitBox('e', 760, 311, 40, 126)}${hitBox('w', 0, 311, 40, 126)}${hitBox('s', 442, 465, 62, 40)}
        ${line(505)}
        <path d="M24 520h74v46H24z"/>${text(61, 555, g.location, 34, 'middle', glass)}
        ${text(114, 555, g.sector.shortName, 35, 'start', ink, 217)}
        <path d="M350 522v41" stroke="${ink}" stroke-width="3"/>
        ${text(565, 555, hint, 33, 'middle', ink, 406)}
        ${hitBox('map', 0, 507, 350, 77)}${hitBox(target ? 'a' : 'b', 351, 507, 449, 77)}`;
    }
    private title(name: string, sub = '') {
        return text(400, 140, name, 46) + (sub ? text(400, 192, sub, 32, 'middle', ink, 714) : '');
    }
    private rows(y: number, height: number, start = 0, limit = 5) {
        const g = this.game;
        return g.actions
            .slice(start, start + limit)
            .map((label, i) => {
                const index = i + start;
                const focus = index === g.cursor;
                const color = focus ? glass : ink;
                const pickup = g.page === 'itemPicker';
                const checked = pickup && g.picked.has(index);
                const detail = pickup
                    ? g.found[index].status.name
                    : g.page === 'bag'
                      ? g.bag[index].status.name
                      : '';
                return `<g transform="translate(0 ${y + i * height})">
            <path d="M42 1h716v${height - 5}H42z" fill="${ink}" opacity="${focus ? 1 : 0.052}"/>
            ${focus ? `<path d="M61 ${height / 2 - 14}l17 12-17 12z" fill="${glass}"/>` : ''}
            ${text(98, height / 2 + 8, (pickup ? (checked ? '[+] ' : '[  ] ') : '') + label, 32, 'start', color, detail ? 380 : 632)}
            ${detail ? text(730, height / 2 + 8, detail, 26, 'end', color, 246) : ''}
            ${hitBox('row' + index, 40, 0, 720, height)}
            </g>`;
            })
            .join('');
    }
    private map() {
        const g = this.game;
        const focus = WORLD_SECTORS[g.cursor];
        return `${this.title('Mapa  /  norte ↑')}
        ${WORLD_SECTORS.map((s, i) => {
            const here = s === g.sector,
                active = i === g.cursor;
            const color = here ? glass : ink;
            return `<g transform="translate(${63 + (i % WORLD_COLS) * 136} ${167 + Math.floor(i / WORLD_COLS) * 68})">
            <path d="M0 0h126v58H0z" fill="${ink}" opacity="${here ? 1 : g.visited.has(s.id) ? 0.27 : 0.07}"/>
            ${active ? `<rect x="1" y="1" width="124" height="56" stroke="${ink}" stroke-width="5" fill="none"/>` : ''}
            ${text(43, 41, 'ABCDE'[s.x] + (s.y + 1), 32, 'middle', color)}
            <g transform="translate(92 42)" fill="${color}">${
                here
                    ? '<circle cy="-13" r="11"/>'
                    : s.kind === 'border'
                      ? '<path d="M-12 4v-38l27 10-22 8V4z"/>'
                      : g.explored.has(s.id)
                        ? '<path d="M-15-15l9 8 20-20 4 4-24 25-14-14z"/>'
                        : repeat(
                              2,
                              (j) =>
                                  `<rect x="${j * 13 - 12}" y="-22" width="10" height="20" opacity="${j < s.danger ? 1 : 0.13}"/>`,
                          )
            }</g>
            ${hitBox('pin' + i, 0, 0, 126, 58)}</g>`;
        }).join('')}
        ${text(400, 482, focus.name + '  /  ' + (focus === g.sector ? 'Você' : g.explored.has(focus.id) ? 'Explorado' : focus.kind === 'border' ? 'Destino' : ['Seguro', 'Risco baixo', 'Risco alto'][focus.danger]), 30)}`;
    }
    private dice() {
        const g = this.game;
        const value = g.roll;
        const won = value >= g.threshold;
        const result = !value
            ? 'Rolando...'
            : (won ? 'Sucesso' : 'Falha') + ([1, 6].includes(value) ? (won ? ' crítico' : ' crítica') : '');
        const { text: description, delta } = g.rollEffect;
        const diff = Math.min(100 - g.sanity, Math.max(-g.sanity, delta));
        const effect = description + (diff ? (diff > 0 ? ' +' : ' ') + diff : '');
        return `${text(400, 130, g.sector.name, 36)}
        ${text(213, 186, 'Mínimo', 28)}${text(566, 186, 'Seu dado', 28)}
        <use href="#dice" filter="url(#shade)"/><g id="dice">
        ${die(g.threshold, 205, 289, 0.79)}
        ${marker(389, 288, 90)}
        ${die(g.dieFace, 560, 289, 0.94)}</g>
        ${repeat(12, (i) => `<path opacity="${i < (1 - g.remaining / rollDuration) * 12 ? 1 : 0.1}" d="M${90 + i * 52} 389h45v8H${90 + i * 52}z"/>`)}
        ${text(400, 445, result, 42)}
        ${text(400, 485, effect || 'Iguale ou supere o mínimo', 29)}`;
    }
    private overlay() {
        const g = this.game;
        let content = '',
            primary = 'Confirmar',
            secondary = 'Voltar';
        switch (g.page) {
            case 'event':
                content = this.title(g.sector.eventTitle!, g.event.text);
                if ('target' in g.event || 'border' in g.event) {
                    const target = 'target' in g.event ? g.event.target : g.cursor ? 3 : 4;
                    content +=
                        g.cursor === 1 && 'target' in g.event
                            ? text(400, 274, 'Sem dado  /  −10 sanidade')
                            : die(target, 227, 261, 0.45) + text(477, 274, 'Mínimo  ' + target + '  /  6', 33);
                    if (g.cursor === 0 || 'border' in g.event) primary = 'Jogar dado';
                } else {
                    content += `<g transform="translate(400 298)">${prop('refuge' in g.event ? 'piano' : 'cache')}</g>`;
                }
                content += this.rows(326, 79);
                break;
            case 'skillCheck':
                primary = g.roll ? 'Seguir' : '';
                secondary = '';
                content = this.dice();
                break;
            case 'menu':
                content = this.title('Dmytro   /   Menu') + this.rows(161, 66);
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
                    .map((s, i) => text(44, 250 + 54 * i, s, 26, 'start', ink, 710))
                    .join('');
                primary = 'Fechar';
                secondary = '';
                break;
            case 'itemPicker':
                content =
                    this.title(
                        'Achados  /  ' + g.picked.size + ' de 2',
                        g.message || 'Escolha até dois itens para levar.',
                    ) + this.rows(214, 70);
                primary = 'Marcar';
                secondary = g.picked.size ? 'Guardar' : 'Sair';
                break;
            case 'bag':
                content = this.title(
                    'Bolsa  /  Dmytro',
                    g.message || (g.status ? 'Aflição  /  ' + g.status.name : 'Sem aflições'),
                );
                if (g.bag.length) {
                    content += this.rows(
                        206,
                        58,
                        Math.min(Math.max(0, g.cursor - 2), Math.max(0, g.bag.length - 5)),
                    );
                    if (g.bag.length > 5) content += text(698, 137, g.cursor + 1 + '/' + g.bag.length, 23);
                } else {
                    content +=
                        `<g transform="translate(400 348) scale(3)">${bagIcon}</g>` +
                        text(400, 425, 'Bolsa vazia');
                    primary = 'Fechar';
                    secondary = '';
                }
                break;
            case 'item':
                content =
                    this.title(g.selectedItem.name, 'Alivia  /  ' + g.selectedItem.status.name) +
                    text(400, 268, g.message || 'Estado  /  ' + (g.status?.name || 'Sem aflições')) +
                    this.rows(332, 73);
                break;
            case 'help':
                content =
                    this.title('Como jogar') +
                    [
                        'Cruze a fronteira ao norte em C1.',
                        'Direcional ou setas para andar.',
                        'A ou Enter para agir. B para voltar.',
                        'Cada área nova custa 4 de sanidade.',
                        'Aflições agravam o custo. Use a bolsa.',
                        'No dado, 6 é crítico. 1 é falha crítica.',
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
                    `<g transform="translate(397 342) scale(1.06)">${explorer(g.victory ? 0 : 2)}</g>` +
                    text(400, 410, 'Dmytro  /  Sanidade ' + g.sanity) +
                    text(400, 468, g.visited.size + ' setores  /  ' + g.explored.size + ' encontros');
                primary = 'Jogar de novo';
                secondary = '';
                break;
        }
        return (
            content +
            line(505) +
            (secondary
                ? '<path d="M399 521v42" stroke="#303831" stroke-width="3"/>' +
                  text(197, 556, 'B   ' + secondary, 33) +
                  text(595, 556, 'A   ' + primary, 33) +
                  hitBox('b', 0, 506, 395, 78) +
                  hitBox('a', 396, 506, 404, 78)
                : half(primary ? 'A   ' + primary : 'Aguarde') + hitBox('a', 0, 506, 800, 78))
        );
    }
    render(tick: number) {
        const g = this.game;
        if (g.sector.id !== this.sectorId) {
            this.backing.innerHTML = print(g.sector);
            this.sectorId = g.sector.id;
        }
        this.backing.style.opacity = g.page === 'world' ? '1' : '.048';
        this.panel.innerHTML = this.hud() + (g.page === 'world' ? this.stage(tick) : this.overlay());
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
