import { Direction, getNeighborSector, getSectorById, STAGE_COLS, STAGE_ROWS, WORLD_SECTORS, WORLD_COLS, sectorCode } from './world/WorldMap';
import { createBoard, directions, inside, same, riskLabels } from './world/Tactics';
import { place, type Choice, type Reflection } from './world/Reflections';
import type { Survivor } from './world/Survivors';

export type Control = Direction | 'a' | 'b' | 'map' | 'bag' | 'log';
export type Page = 'world' | 'menu' | 'map' | 'bag' | 'log' | 'help' | 'reset' | 'item' | 'event' | 'dialogue' | 'gameOver';
const shortcuts = ['map', 'bag', 'log'] as const;
const menu = ['map', 'bag', 'log', 'help', 'reset'] as const;
export const crossingMinimum = 40;
export const solitude = 6;
type Memory = { name: string; text: string; recalled: boolean };

export class Game {
    page: Page = 'world';
    sector = getSectorById('camp')!;
    col = 5;
    row = 5;
    facing: Direction = 'n';
    steps = 0;
    visited = new Set([this.sector.id]);
    explored = new Set<string>();
    boards = new Map<string, ReturnType<typeof createBoard>>();
    conversations = new Map<string, Choice>();
    sanity = 65;
    bag: Memory[] = [];
    log: string[] = [];
    cursor = 0;
    message = 'Rumo a E1 / Sanidade ' + crossingMinimum + '+';
    victory = false;
    ending = '';
    response = '';
    effect = '';
    private itemIndex = 0;

    constructor() {
        this.note('Meu nome é Dmytro.');
        this.note('A cidade ficou vazia.');
        this.note('Quero uma vida nova ao norte.');
        this.note('Fronteira E1 / ' + crossingMinimum + ' de sanidade');
    }
    get hour() { return 7 + this.visited.size; }
    get day() { return 1 + Math.floor(this.hour / 24); }
    get time() { return String(this.hour % 24).padStart(2, '0') + ':00'; }
    get location() { return sectorCode(this.sector); }
    get board() {
        let board = this.boards.get(this.sector.id);
        if (!board) {
            board = createBoard(this.sector);
            this.boards.set(this.sector.id, board);
        }
        return board;
    }
    get objects() { return this.board.obstacles; }
    get loot() {
        return this.board.loot.filter(drop => !this.bag.some(memory => memory.name === drop.item.name));
    }
    get npc(): Survivor | undefined {
        const npc = this.board.npc;
        return npc && same(this, npc) ? npc : undefined;
    }
    get object() { return this.loot.find(drop => same(this, drop))?.item; }
    get atBorder() { return this.sector.kind === 'border' && same(this, this.board.site); }
    get target() {
        if (this.npc) return { label: 'Ouvir ' + this.npc.name };
        if (this.object) return { label: this.object.name };
        if (!same(this, this.board.site) || this.explored.has(this.sector.id)) return undefined;
        return { label: this.atBorder ? 'Cruzar fronteira' : 'Observar' };
    }
    get risk() { return riskLabels[this.sector.danger]; }
    get selectedItem() { return this.bag[this.itemIndex]; }
    // Capture the encounter before taking a keepsake removes it from the street.
    scene?: Reflection = undefined;
    examiningObject = false;
    get actions(): string[] {
        switch (this.page) {
            case 'menu': return ['Mapa', 'Bolsa de lembranças', 'Diário', 'Como jogar', 'Reiniciar'];
            case 'event':
            case 'dialogue':
                if (this.response) return ['Continuar'];
                if (this.atBorder) return this.sanity >= crossingMinimum
                    ? ['Atravessar e procurar uma casa', 'Atravessar e conhecer alguém', 'Voltar à cidade']
                    : ['Voltar à cidade'];
                return [...this.scene!.choices.map(c => c.label), this.npc ? 'Despedir-se' : 'Deixar para depois'];
            case 'reset': return ['Voltar', 'Recomeçar'];
            case 'bag': return this.bag.map(m => m.name);
            case 'item': return this.selectedItem.recalled ? ['Voltar à bolsa'] : ['Recordar  /  +5', 'Voltar à bolsa'];
            case 'map': return WORLD_SECTORS.map(s => s.name);
            case 'log': return this.log;
            default: return [];
        }
    }
    private note(text: string) { this.log.unshift(this.time + '  ' + text); }
    private open(page: Page, cursor = 0) {
        this.page = page;
        this.scene = undefined;
        this.examiningObject = false;
        this.cursor = page === 'map' ? this.sector.y * WORLD_COLS + this.sector.x : cursor;
        this.message = '';
        this.response = '';
        this.effect = '';
    }
    private change(amount: number, source: string) {
        const old = this.sanity;
        this.sanity = Math.max(0, Math.min(100, old + amount));
        const diff = this.sanity - old;
        const value = (diff > 0 ? '+' : '') + diff;
        this.effect = 'Sanidade ' + value;
        this.note(source + '  ' + value);
        if (!this.sanity) {
            this.ending = 'Guardo o mapa. Talvez amanhã eu tente.';
            this.open('gameOver');
        }
    }
    private move(dir: Direction) {
        const [dx, dy] = directions[dir];
        let cell = { col: this.col + dx, row: this.row + dy };
        this.facing = dir;
        this.message = '';
        if (!inside(cell)) {
            const next = getNeighborSector(this.sector, dir);
            if (!next) {
                this.message = 'Sem passagem.';
                return;
            }
            this.sector = next;
            cell = { col: (cell.col + STAGE_COLS) % STAGE_COLS, row: (cell.row + STAGE_ROWS) % STAGE_ROWS };
            if (!this.visited.has(next.id)) {
                this.visited.add(next.id);
                this.change(-solitude, 'Solidão em ' + this.location);
                if (!this.sanity) return;
                this.message = 'Solidão / ' + this.effect;
            }
        }
        if (this.objects.some(o => same(o, cell))) {
            this.message = 'Caminho bloqueado.';
            return;
        }
        this.col = cell.col;
        this.row = cell.row;
        this.steps++;
        if (this.target) this.interact();
    }
    private interact() {
        const npc = this.npc;
        if (npc) {
            this.open('dialogue');
            this.scene = { name: npc.name, prompt: npc.greeting, choices: npc.replies };
            this.response = this.conversations.get(npc.name)?.text ?? '';
            if (this.response) this.effect = 'Lembro da conversa';
        } else if (this.target) {
            this.open('event');
            this.examiningObject = !!this.object;
            this.scene = this.atBorder ? undefined : this.object ?? place(this.sector);
        } else if (!this.steps) this.open('help');
        else this.message = 'Procure sinais de vida.';
    }
    private choose() {
        if (this.response || this.cursor === this.actions.length - 1) {
            this.open('world');
            return;
        }
        if (this.atBorder) {
            this.victory = true;
            const promise = [...this.conversations.values()].reverse().find(reply => reply.homecoming);
            this.ending = this.cursor === 0
                ? this.bag.some(memory => memory.name === 'Chave')
                    ? 'A chave não serve. O vizinho abre para mim.'
                    : 'Cruzei. Na janela da minha casa vai ter luz.'
                : promise?.homecoming ?? 'Cruzei. Pergunto o nome de um vizinho.';
            this.open('gameOver');
            return;
        }
        const scene = this.scene!;
        const choice = scene.choices[this.cursor];
        if (this.npc) this.conversations.set(scene.name, choice);
        else if (this.examiningObject) this.bag.push({ name: scene.name, text: choice.text, recalled: false });
        else this.explored.add(this.sector.id);
        this.cursor = 0;
        this.response = choice.text;
        this.note(choice.label);
        this.change(choice.delta, scene.name);
    }
    private recall() {
        const memory = this.selectedItem;
        if (!this.cursor && !memory.recalled) {
            if (this.sanity === 100) {
                this.message = 'Sanidade cheia';
                return;
            }
            memory.recalled = true;
            this.change(5, 'Recordei ' + memory.name);
            const effect = this.effect;
            this.open('bag', this.itemIndex);
            this.message = effect;
        } else this.open('bag', this.itemIndex);
    }
    press(key: Control) {
        if (this.page === 'gameOver') {
            if (key === 'a') Object.assign(this, new Game());
            return;
        }
        if (key === 'bag' || key === 'map' || key === 'log') {
            if (['world', 'menu', ...shortcuts].includes(this.page)) this.open(this.page === key ? 'world' : key);
            return;
        }
        if (key === 'b') {
            if (this.page === 'item') this.open('bag', this.itemIndex);
            else if (this.page === 'reset' || this.page === 'help') this.open('menu');
            else this.open(this.page === 'world' ? 'menu' : 'world');
            return;
        }
        if (this.page === 'world') return key === 'a' ? this.interact() : this.move(key);
        const n = this.actions.length;
        if (key !== 'a') {
            this.message = '';
            const stride = this.page === 'map' && (key === 'n' || key === 's') ? WORLD_COLS : 1;
            if (n) this.cursor = (this.cursor + n + stride * (key === 'n' || key === 'w' ? -1 : 1)) % n;
            return;
        }
        switch (this.page) {
            case 'menu': this.open(menu[this.cursor]); break;
            case 'dialogue':
            case 'event': this.choose(); break;
            case 'reset':
                if (this.cursor) Object.assign(this, new Game());
                else this.open('menu');
                break;
            case 'bag':
                if (n) {
                    this.itemIndex = this.cursor;
                    this.open('item');
                } else this.open('world');
                break;
            case 'item': this.recall(); break;
            default: this.open('world');
        }
    }
}
