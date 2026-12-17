import {
    Direction,
    getNeighborSector,
    getSectorById,
    STAGE_COLS,
    STAGE_ROWS,
    WorldObject,
    WORLD_SECTORS,
} from './world/WorldMap';
import { encounters } from './seeds/EventSeeds';
import { StatusSeeds } from './seeds/AfflictionSeeds';
import { ItemSeeds } from './seeds/ItemSeeds';
import { Item } from './entities/Item';
import { Status } from './entities/Status';
import { Dice } from './entities/Dice';

export type Control = Direction | 'a' | 'b' | 'map' | 'bag' | 'log';
export type Page =
    | 'world'
    | 'menu'
    | 'map'
    | 'bag'
    | 'log'
    | 'help'
    | 'reset'
    | 'itemPicker'
    | 'item'
    | 'event'
    | 'skillCheck'
    | 'gameOver';
export const rollDuration = 1080;
const shortcuts = ['map', 'bag', 'log'] as const;
const menu = ['map', 'bag', 'log', 'help', 'reset'] as const;
const delta = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
const border = ['Cruzar o gelo', 'Esperar a ronda'];

export class Game {
    page: Page = 'world';
    sector = getSectorById('camp')!;
    col = 2;
    row = 1;
    facing = 1;
    steps = 0;
    visited = new Set([this.sector.id]);
    explored = new Set<string>();
    looted = new Set<string>();
    sanity = 100;
    status: Status | undefined = undefined;
    bag: Item[] = [];
    found: Item[] = [];
    picked = new Set<number>();
    log: string[] = [];
    cursor = 0;
    message = '';
    roll = 0;
    remaining = 0;
    choice = 0;
    victory = false;
    ending = '';
    constructor() {
        this.note('Fevereiro de 2022. Estou só.');
        this.note('Preciso cruzar a fronteira norte.');
    }

    get hour() {
        return 7 + this.visited.size;
    }
    get day() {
        return 1 + Math.floor(this.hour / 24);
    }
    get time() {
        return String(this.hour % 24).padStart(2, '0') + ':00';
    }
    get location() {
        return 'ABCDE'[this.sector.x] + (this.sector.y + 1);
    }
    get event() {
        return encounters[this.sector.eventTitle!];
    }
    get objects() {
        return this.sector.objects.filter(
            (o) => !this.looted.has(o.id) && !(this.isEvent(o) && this.explored.has(this.sector.id)),
        );
    }
    isEvent(o: WorldObject) {
        return ['piano', 'event', 'gate'].includes(o.kind) || o.id === 'g1-ev';
    }
    get target() {
        return this.objects.find(
            (o) =>
                Math.abs(this.col - o.col) + Math.abs(this.row - o.row) === 1 &&
                (this.isEvent(o) || ['sign', 'cache'].includes(o.kind)),
        );
    }
    get threshold() {
        return 'target' in this.event ? this.event.target : this.choice === 0 ? 4 : 3;
    }
    get actions(): string[] {
        switch (this.page) {
            case 'menu':
                return ['Mapa', 'Bolsa', 'Diário', 'Como jogar', 'Reiniciar'];
            case 'event': {
                const e = this.event;
                if ('target' in e) return [e.action + '  /  ' + e.target + '+', e.avoid + '  /  −10'];
                if ('border' in e) return [border[0] + '  /  4+', border[1] + '  /  3+'];
                if ('refuge' in e) return ['Descansar  /  +15', 'Vasculhar'];
                return ['Vasculhar', 'Seguir'];
            }
            case 'reset':
                return ['Voltar', 'Recomeçar'];
            case 'itemPicker':
                return this.found.map((item) => item.name);
            case 'bag':
                return this.bag.map((item) => item.name + item.showAmount());
            case 'item':
                return ['Usar', 'Descartar'];
            case 'map':
                return WORLD_SECTORS.map((s) => s.name);
            case 'log':
                return this.log;
            default:
                return [];
        }
    }
    private note(text: string) {
        this.log.unshift(this.time + '  ' + text);
    }
    private open(page: Page, cursor = 0) {
        this.page = page;
        this.cursor = page === 'map' ? WORLD_SECTORS.indexOf(this.sector) : cursor;
        this.message = '';
    }
    private change(amount: number, text: string) {
        const old = this.sanity;
        this.sanity = Math.max(0, Math.min(100, old + amount));
        const diff = this.sanity - old;
        this.message = text + (diff ? '  ' + (diff > 0 ? '+' : '') + diff : '');
        this.note(this.message);
        if (!this.sanity) {
            this.ending = 'A mente cede. O caminho se perde.';
            this.open('gameOver');
        }
    }
    private move(dir: Direction) {
        this.message = '';
        const [dx, dy] = delta[dir];
        this.facing = dx || this.facing;
        let x = this.col + dx,
            y = this.row + dy;
        if (x < 0 || y < 0 || x >= STAGE_COLS || y >= STAGE_ROWS) {
            const next = getNeighborSector(this.sector, dir);
            if (!next) {
                this.message = 'Sem passagem.';
                return;
            }
            this.sector = next;
            x = (x + STAGE_COLS) % STAGE_COLS;
            y = (y + STAGE_ROWS) % STAGE_ROWS;
            // Enter at the closest free slot when a prop blocks the opposite edge.
            const cells = Array.from({ length: STAGE_COLS * STAGE_ROWS }, (_, i) => [
                i % STAGE_COLS,
                Math.floor(i / STAGE_COLS),
            ]);
            const distance = ([c, r]: number[]) => Math.abs(c - x) + Math.abs(r - y);
            [x, y] = cells
                .sort((a, b) => distance(a) - distance(b))
                .find(([c, r]) => !this.objects.some((o) => o.col === c && o.row === r && o.solid))!;
            if (!this.visited.has(next.id)) {
                this.visited.add(next.id);
                this.change(-4 - (this.status?.healthPerHour || 0), next.name);
                if (this.target) this.message = '';
            }
        } else {
            const hit = this.objects.find((o) => o.col === x && o.row === y && o.solid);
            if (hit) return this.interact(hit);
        }
        this.col = x;
        this.row = y;
        this.steps++;
    }
    private interact(o = this.target) {
        if (!o && !this.steps) return this.open('help');
        if (!o) {
            this.message = 'Aproxime-se de um objeto.';
            return;
        }
        if (this.isEvent(o)) this.open('event');
        else if (o.kind === 'cache') {
            this.looted.add(o.id);
            this.note(o.label);
            this.search();
        } else this.message = o.label;
    }
    private search() {
        this.found = Array.from({ length: 4 }, () => ItemSeeds.getOneRandomItem());
        this.picked.clear();
        this.open('itemPicker');
    }
    private take() {
        for (const index of this.picked) {
            const item = this.found[index];
            const stack = this.bag.find((i) => i.name === item.name);
            if (stack) stack.increaseAmount();
            else this.bag.push(item);
            this.note('Bolsa + ' + item.name);
        }
        this.open('world');
        this.message = this.picked.size ? 'Guardado na bolsa.' : 'Nada recolhido.';
        this.found = [];
        this.picked.clear();
    }
    private itemIndex = 0;
    get selectedItem() {
        return this.bag[this.itemIndex];
    }
    private use() {
        const item = this.selectedItem;
        if (!this.cursor) {
            if (item.status !== this.status) {
                this.message = 'Não há essa aflição.';
                return;
            }
            this.note(item.status.name + ' passou.');
            this.status = undefined;
        } else this.note('Descartei ' + item.name);
        item.decreaseAmount();
        if (!item.amount) this.bag.splice(this.itemIndex, 1);
        this.open('bag', Math.max(0, Math.min(this.bag.length - 1, this.itemIndex)));
    }
    private choose() {
        this.choice = this.cursor;
        const e = this.event;
        this.explored.add(this.sector.id);
        this.note(this.sector.eventTitle + ' ' + this.actions[this.cursor]);
        this.open('world');
        if ('border' in e || ('target' in e && !this.choice)) {
            this.roll = 0;
            this.remaining = rollDuration;
            this.open('skillCheck');
        } else if ('target' in e) this.change(-10, 'A lembrança persiste.');
        else if ('refuge' in e && !this.choice) this.change(15, 'Uma hora de paz.');
        else if ('refuge' in e || !this.choice) this.search();
    }
    advanceTime(ms: number) {
        if (!this.remaining) return;
        this.remaining = Math.max(0, this.remaining - ms);
        if (!this.remaining) this.roll = new Dice().roll();
    }
    get dieFace() {
        return (
            this.roll ||
            [2, 5, 1, 4, 6, 3, 5, 2, 6, 4, 1, 3][Math.floor((rollDuration - this.remaining) / 90)] ||
            0
        );
    }
    // The preview and the committed outcome use the same calculation.
    get rollEffect() {
        if (!this.roll) return { text: '', delta: 0 };
        const e = this.event;
        const success = this.roll >= this.threshold;
        const penalty = this.roll === 1 ? 12 : 0;
        if ('border' in e) {
            const delta = success ? (this.choice ? 0 : 10) : (this.choice ? -15 : -45) - penalty;
            return { text: success ? 'Travessia segura' : 'Travessia', delta };
        }
        if ('target' in e) {
            if (success)
                return {
                    text: e.success,
                    delta: (e.target === 3 ? 15 : 20) + (this.roll === 6 && !this.status ? 10 : 0),
                };
            const loss = (e.target === 3 ? 18 : 32) * (this.status ? 1.5 : 1);
            return { text: e.status, delta: -loss - penalty };
        }
        return { text: '', delta: 0 };
    }
    private resolve() {
        if (!this.roll) return;
        const e = this.event;
        const success = this.roll >= this.threshold;
        this.note('Dado ' + this.roll + ' / mínimo ' + this.threshold);
        this.open('world');
        const { text, delta } = this.rollEffect;
        if (this.roll === 6 && this.status) {
            this.note(this.status.name + ' passou.');
            this.status = undefined;
        }
        if ('border' in e) {
            this.change(delta, text);
            if (!this.sanity) return;
            this.victory = true;
            this.ending = this.choice
                ? success
                    ? 'A ronda passa. Você cruza a ponte.'
                    : 'Holofotes. Você escapa por pouco.'
                : success
                  ? 'O gelo sustenta. A margem, enfim.'
                  : 'Água gelada. Você chega a nado.';
            this.open('gameOver');
        } else if ('target' in e) {
            if (!success) this.status = StatusSeeds.getStatusByName(e.status);
            this.change(delta, text);
        }
    }
    private restart() {
        Object.assign(this, new Game());
    }

    press(key: Control) {
        if (this.page === 'skillCheck') {
            if (key === 'a') this.resolve();
            return;
        }
        if (this.page === 'gameOver') {
            if (key === 'a') this.restart();
            return;
        }
        if (key === 'bag' || key === 'map' || key === 'log') {
            if (['world', 'menu', ...shortcuts].includes(this.page)) this.open(this.page === key ? 'world' : key);
            return;
        }
        if (key === 'b') {
            if (this.page === 'itemPicker') this.take();
            else if (this.page === 'item') this.open('bag', this.itemIndex);
            else if (this.page === 'reset' || this.page === 'help') this.open('menu');
            else this.open(this.page === 'world' ? 'menu' : 'world');
            return;
        }
        if (this.page === 'world') return key === 'a' ? this.interact() : this.move(key);
        const n = this.actions.length;
        if (key !== 'a') {
            this.message = '';
            const stride = this.page === 'map' && (key === 'n' || key === 's') ? 5 : 1;
            if (n) this.cursor = (this.cursor + n + stride * (key === 'n' || key === 'w' ? -1 : 1)) % n;
            return;
        }
        switch (this.page) {
            case 'menu':
                this.open(menu[this.cursor]);
                break;
            case 'event':
                this.choose();
                break;
            case 'reset':
                if (this.cursor) this.restart();
                else this.open('menu');
                break;
            case 'itemPicker':
                this.message = '';
                if (this.picked.has(this.cursor)) this.picked.delete(this.cursor);
                else if (this.picked.size < 2) this.picked.add(this.cursor);
                else this.message = 'Limite de 2 itens.';
                break;
            case 'bag':
                if (n) {
                    this.itemIndex = this.cursor;
                    this.open('item');
                } else this.open('world');
                break;
            case 'item':
                this.use();
                break;
            default:
                this.open('world');
        }
    }
}
