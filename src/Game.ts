import {
    Direction,
    getNeighborSector,
    getSectorById,
    STAGE_COLS,
    STAGE_ROWS,
    WORLD_SECTORS,
    WORLD_COLS,
    sectorCode,
} from './world/WorldMap';
import { encounters } from './seeds/EventSeeds';
import { StatusSeeds } from './seeds/AfflictionSeeds';
import {
    Cell,
    Enemy,
    createBoard,
    directions,
    distance,
    inside,
    neighbors,
    nextStep,
    same,
    riskLabels,
} from './world/Tactics';
import { searchRewards } from './seeds/ItemSeeds';
import { crossingOptions, crossingCost, rope } from './world/Crossing';
import { Item } from './entities/Item';
import { Status } from './entities/Status';
import type { Survivor } from './world/Survivors';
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
    | 'item'
    | 'event'
    | 'combat'
    | 'dialogue'
    | 'skillCheck'
    | 'gameOver';
export const rollDuration = 1080;
const shortcuts = ['map', 'bag', 'log'] as const;
const menu = ['map', 'bag', 'log', 'help', 'reset'] as const;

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
    opponent: Enemy | undefined = undefined;
    conversation: { npc: Survivor; reply?: number } | undefined = undefined;
    gifts = new Set<string>();
    test: 'search' | 'fight' | 'border' = 'search';
    sanity = 100;
    status: Status | undefined = undefined;
    bag: Item[] = [];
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
        return sectorCode(this.sector);
    }
    get event() {
        return encounters[this.sector.eventTitle!];
    }
    get board() {
        let board = this.boards.get(this.sector.id);
        if (!board) {
            board = createBoard(this.sector);
            this.boards.set(this.sector.id, board);
        }
        return board;
    }
    get objects() {
        return this.board.obstacles;
    }
    get target() {
        if (!same(this, this.board.site) || this.explored.has(this.sector.id)) return undefined;
        return { label: this.sector.kind === 'border' ? 'Cruzar fronteira' : 'Explorar' };
    }
    get risk() {
        return riskLabels[this.sector.danger];
    }
    get crossings() {
        return crossingOptions(this.bag);
    }
    get threshold() {
        if (this.test === 'fight') return this.opponent?.kind === 'Soldado' ? 4 : 3;
        if (this.test === 'border') return this.crossings[this.choice].minimum;
        return 2 + this.sector.danger;
    }
    private blocked(cell: Cell) {
        return this.objects.some((o) => same(o, cell));
    }
    private occupied(cell: Cell) {
        return this.board.enemies.some((e) => same(e, cell));
    }

    get actions(): string[] {
        switch (this.page) {
            case 'menu':
                return ['Mapa', 'Bolsa', 'Diário', 'Como jogar', 'Reiniciar'];
            case 'event':
                return this.sector.kind === 'border'
                    ? [...this.crossings.map((option) => option.label + ' / ' + option.minimum + '+'), 'Sair']
                    : ['Explorar  /  ' + (2 + this.sector.danger) + '+', 'Sair'];
            case 'combat':
                return ['Jogar dado'];
            case 'dialogue': {
                const { npc, reply } = this.conversation!;
                if (reply === undefined) return [...npc.replies.map((option) => option.label), 'Despedir-se'];
                const outcome = npc.replies[reply].outcome;
                if (outcome === 'rob') {
                    return this.bag.length ? ['Entregar ' + this.bag[0].name, 'Resistir'] : ['Resistir'];
                }
                return [outcome === 'fight' ? 'Defender-se' : 'Continuar'];
            }
            case 'reset':
                return ['Voltar', 'Recomeçar'];
            case 'bag':
                return this.bag.map((item) => item.name + item.showAmount());
            case 'item':
                return [this.selectedItem.name === rope ? 'Guardar' : 'Usar', 'Descartar'];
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
        this.cursor = page === 'map' ? this.sector.y * WORLD_COLS + this.sector.x : cursor;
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
                this.change(-4 - (this.status?.healthPerHour || 0), next.name);
                if (!this.sanity) return;
            }
        }
        if (this.blocked(cell)) {
            this.message = 'Caminho bloqueado.';
            return;
        }
        const enemy = this.board.enemies.find((e) => same(cell, e));
        if (enemy) {
            this.challenge(enemy);
            return;
        }
        this.col = cell.col;
        this.row = cell.row;
        this.steps++;
        this.collect();
        this.enemyTurn();
        if (this.page === 'world') {
            if (this.board.npc && same(this, this.board.npc)) this.talk(this.board.npc);
            else if (this.target) this.open('event');
        }
    }

    private talk(npc: Survivor) {
        this.conversation = { npc };
        this.open('dialogue');
    }

    private reply() {
        const talk = this.conversation!;
        const { npc } = talk;
        if (talk.reply === undefined) {
            if (this.cursor >= npc.replies.length) {
                this.closeDialogue();
                return;
            }
            talk.reply = this.cursor;
            this.cursor = 0;
            return;
        }

        const outcome = npc.replies[talk.reply].outcome;
        const surrender = outcome === 'rob' && this.bag.length > 0 && this.cursor === 0;
        this.closeDialogue();
        if (surrender) {
            const item = this.bag[0];
            item.decreaseAmount();
            if (!item.amount) this.bag.shift();
            this.board.npc = undefined;
            this.message = npc.name + ' levou ' + item.name + '.';
            this.note(this.message);
        } else if (outcome === 'rob' || outcome === 'fight') {
            this.board.npc = undefined;
            const cell = neighbors(this).find((p) => !this.blocked(p) && !this.occupied(p)) ?? npc;
            const enemy: Enemy = { ...cell, kind: 'Saqueador', alerted: true };
            this.board.enemies.push(enemy);
            this.note(npc.name + ' atacou.');
            this.challenge(enemy);
        } else if (outcome === 'gift') {
            if (this.gifts.has(npc.name)) {
                this.message = npc.name + ' já lhe deu tudo que podia.';
                return;
            }
            this.gifts.add(npc.name);
            const item = new Item(npc.gift!, undefined, 10);
            this.placeLoot(item);
            this.message = npc.name + ' deixou ' + item.name + ' no chão.';
            this.note(this.message);
        }
    }

    private closeDialogue() {
        this.conversation = undefined;
        this.open('world');
    }

    private collect() {
        const index = this.board.loot.findIndex((drop) => same(drop, this));
        if (index < 0) return;
        const [{ item }] = this.board.loot.splice(index, 1);
        const stack = this.bag.find((i) => i.name === item.name);
        if (stack) stack.increaseAmount();
        else this.bag.push(item);
        this.message = 'Recolhido: ' + item.name;
        this.note(this.message);
    }

    private enemyTurn() {
        let encounter: Enemy | undefined;
        for (const enemy of this.board.enemies) {
            const gap = distance(enemy, this);
            if (gap > 4) enemy.alerted = false;
            if (gap <= 3 && !enemy.alerted) {
                enemy.alerted = true;
                continue;
            }
            if (!enemy.alerted) continue;
            if (gap <= 1) {
                encounter ??= enemy;
                continue;
            }
            const step = nextStep(
                enemy,
                this,
                (p) =>
                    this.blocked(p) ||
                    (this.board.npc && same(p, this.board.npc)) ||
                    this.board.enemies.some((other) => other !== enemy && same(other, p)),
            );
            if (step) {
                Object.assign(enemy, step);
                if (distance(enemy, this) === 1) encounter ??= enemy;
            }
        }
        if (encounter) this.challenge(encounter);
    }

    private challenge(enemy: Enemy) {
        enemy.alerted = true;
        this.opponent = enemy;
        this.test = 'fight';
        this.open('combat');
    }

    private interact() {
        if (this.board.npc && same(this, this.board.npc)) this.talk(this.board.npc);
        else if (this.target) this.open('event');
        else if (!this.steps) this.open('help');
        else this.message = 'Pise na entrada de um local.';
    }

    private dropReward() {
        const { name, recovery } = searchRewards[this.sector.danger];
        this.placeLoot(new Item(name, undefined, recovery));
    }

    private placeLoot(item: Item) {
        const { site, npc, loot } = this.board;
        const available = (p: Cell) =>
            !same(this, p) &&
            !same(site, p) &&
            !(npc && same(npc, p)) &&
            !this.blocked(p) &&
            !this.occupied(p) &&
            !loot.some((drop) => same(drop, p));
        const p = neighbors(this).find(available);
        const cell =
            p ??
            Array.from({ length: STAGE_COLS * STAGE_ROWS }, (_, i) => ({
                col: i % STAGE_COLS,
                row: Math.floor(i / STAGE_COLS),
            }))
                .filter(available)
                .sort((a, b) => distance(a, this) - distance(b, this))[0];
        this.board.loot.push({ ...cell, item });
        this.message = 'Achado no chão: ' + item.name;
        this.note(this.message);
    }
    private itemIndex = 0;
    get selectedItem() {
        return this.bag[this.itemIndex];
    }
    private use() {
        const item = this.selectedItem;
        if (!this.cursor) {
            if (item.name === rope) {
                this.open('bag', this.itemIndex);
                return;
            }
            if (item.recovery) {
                if (this.sanity === 100) {
                    this.message = 'Sanidade cheia.';
                    return;
                }
                this.change(item.recovery, item.name);
            } else if (!item.status || item.status !== this.status) {
                this.message = 'Não há essa aflição.';
                return;
            } else {
                this.note(item.status.name + ' passou.');
                this.status = undefined;
            }
        } else this.note('Descartei ' + item.name);
        item.decreaseAmount();
        if (!item.amount) this.bag.splice(this.itemIndex, 1);
        this.open('bag', Math.max(0, Math.min(this.bag.length - 1, this.itemIndex)));
    }
    private choose() {
        this.choice = this.cursor;
        if (this.actions[this.cursor] === 'Sair') {
            this.open('world');
            return;
        }
        this.test = this.sector.kind === 'border' ? 'border' : 'search';
        this.startRoll();
    }
    private startRoll() {
        this.roll = 0;
        this.remaining = rollDuration;
        this.open('skillCheck');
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
        const win = this.roll >= this.threshold;
        if (this.test === 'border') {
            const cost = crossingCost(this.crossings[this.choice], this.roll);
            return {
                text:
                    cost >= this.sanity
                        ? 'Travessia fatal'
                        : !win
                          ? 'Travessia'
                          : cost
                            ? 'Espera sem comida'
                            : 'Passagem livre',
                delta: -cost,
            };
        }
        if (this.test === 'search')
            return { text: win ? 'Suprimento encontrado' : 'Inimigo na entrada', delta: 0 };
        return {
            text: win ? 'Inimigo derrotado' : 'Você recuou',
            delta: win ? 0 : -(this.opponent?.kind === 'Soldado' ? 20 : 14) - (this.roll === 1 ? 8 : 0),
        };
    }
    get rollSucceeded() {
        return this.roll >= this.threshold && this.sanity + this.rollEffect.delta > 0;
    }
    private resolve() {
        if (!this.roll) return;
        const win = this.roll >= this.threshold;
        const result = this.rollEffect;
        this.note('Dado ' + this.roll + ' / mínimo ' + this.threshold);
        this.open('world');
        if (this.test === 'border') {
            const route = this.crossings[this.choice];
            if (route.prepared) {
                const index = this.bag.findIndex((item) => item.name === route.equipment);
                const item = this.bag[index];
                item.decreaseAmount();
                if (!item.amount) this.bag.splice(index, 1);
                this.note('Usei ' + route.equipment + ' na fronteira.');
            }
            this.change(result.delta, result.text);
            if (!this.sanity) return;
            this.victory = true;
            this.ending = win ? 'Você alcança a margem norte.' : 'Você cruza a fronteira por pouco.';
            this.open('gameOver');
        } else if (this.test === 'search') {
            this.explored.add(this.sector.id);
            if (win) {
                this.dropReward();
                return;
            }
            const cell = neighbors(this).find((p) => !this.blocked(p) && !this.occupied(p)) ?? this.board.site;
            const kind = this.sector.danger === 2 ? 'Soldado' : 'Mutante';
            const enemy: Enemy = { ...cell, kind, alerted: true };
            this.board.enemies.push(enemy);
            this.challenge(enemy);
        } else {
            const enemy = this.opponent!;
            if (win || enemy.kind === 'Saqueador')
                this.board.enemies = this.board.enemies.filter((e) => e !== enemy);
            if (!win) {
                const retreat = neighbors(enemy).find(
                    (p) => distance(p, this) > 1 && !this.blocked(p) && !this.occupied(p),
                );
                if (retreat && enemy.kind !== 'Saqueador') Object.assign(enemy, retreat);
                enemy.alerted = false;
                this.status = StatusSeeds.getStatusByName(enemy.kind === 'Mutante' ? 'Medo' : 'Trauma');
            }
            this.opponent = undefined;
            this.change(result.delta, result.text);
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
        if (this.page === 'combat' && key === 'b') return;
        if (key === 'b' && this.page === 'dialogue') {
            const reply = this.conversation!.reply;
            const outcome = reply === undefined ? undefined : this.conversation!.npc.replies[reply].outcome;
            if (outcome !== 'rob' && outcome !== 'fight') this.closeDialogue();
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
            case 'menu':
                this.open(menu[this.cursor]);
                break;
            case 'dialogue':
                this.reply();
                break;
            case 'event':
                this.choose();
                break;
            case 'reset':
                if (this.cursor) this.restart();
                else this.open('menu');
                break;
            case 'combat':
                this.startRoll();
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
