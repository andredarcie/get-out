import { Game } from '../Game';
import { GameStates } from '../enums/GameStates';
import { EventSeeds } from '../seeds/EventSeeds';
import { Character } from '../entities/Character';
import { LogType } from './LogManager';
import {
    Direction,
    STAGE_COLS,
    STAGE_ROWS,
    WORLD_COLS,
    WORLD_ROWS,
    WorldObject,
    WorldSector,
    getNeighborSector,
    getSectorAt,
    getSectorById,
} from '../world/WorldMap';
import { LcdRenderer } from '../world/LcdRenderer';

export class WorldManager {
    private readonly _game: Game;
    private _lcdContainer: HTMLElement;
    private _renderer: LcdRenderer;
    private _statusLine: HTMLElement;
    private _familyStrip: HTMLElement;
    private _minimap: HTMLElement;
    private _actionBtn: HTMLButtonElement;
    private _bagBtn: HTMLButtonElement;
    private _mapBtn: HTMLButtonElement;
    private _logBtn: HTMLButtonElement;
    private _tick: number = 0;
    private _tickTimer: ReturnType<typeof setInterval> | null = null;
    private _statusOverride: string | null = null;

    constructor() {
        this._game = Game.getInstance();
        this._lcdContainer = document.getElementById('lcd-screen')!;
        this._statusLine = document.getElementById('world-status-line')!;
        this._familyStrip = document.getElementById('world-family-strip')!;
        this._minimap = document.getElementById('world-minimap')!;
        this._actionBtn = document.getElementById('lcd-action-btn') as HTMLButtonElement;
        this._bagBtn = document.getElementById('world-bag-btn') as HTMLButtonElement;
        this._mapBtn = document.getElementById('world-map-btn') as HTMLButtonElement;
        this._logBtn = document.getElementById('world-log-btn') as HTMLButtonElement;

        this._renderer = new LcdRenderer(this._lcdContainer, (col, row) => this.onTapTile(col, row));
        this.bindControls();
    }

    public start(): void {
        this._statusOverride = null;
        this.startClockTick();
        this.render();
    }

    public stop(): void {
        if (this._tickTimer !== null) {
            clearInterval(this._tickTimer);
            this._tickTimer = null;
        }
    }

    public getCurrentSector(): WorldSector {
        return getSectorById(this._game.state.currentMapNodeId) ?? getSectorById('camp')!;
    }

    private startClockTick(): void {
        this.stop();
        this._tickTimer = setInterval(() => {
            if (this._game.stateManager.currentState !== GameStates.WORLD) {
                this.stop();
                return;
            }
            this._tick++;
            this.renderLcdOnly();
        }, 650);
    }

    private bindControls(): void {
        const bindDir = (id: string, dir: Direction) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('click', () => this.move(dir));
        };

        bindDir('dpad-up', 'n');
        bindDir('dpad-down', 's');
        bindDir('dpad-left', 'w');
        bindDir('dpad-right', 'e');

        this._actionBtn.addEventListener('click', () => this.interact());
        this._mapBtn.addEventListener('click', () => {
            this._game.audioManager.playButtonSound();
            this._game.stateManager.goToState(GameStates.MAP);
        });
        this._bagBtn.addEventListener('click', () => {
            this._game.audioManager.playButtonSound();
            this._game.stateManager.goToState(GameStates.BAG);
        });
        this._logBtn.addEventListener('click', () => {
            this._game.audioManager.playButtonSound();
            this._game.stateManager.goToState(GameStates.LOG);
        });

        window.addEventListener('keydown', (e) => {
            if (this._game.stateManager.currentState !== GameStates.WORLD) return;
            const key = e.key.toLowerCase();
            if (key === 'arrowup' || key === 'w') { e.preventDefault(); this.move('n'); }
            else if (key === 'arrowdown' || key === 's') { e.preventDefault(); this.move('s'); }
            else if (key === 'arrowleft' || key === 'a') { e.preventDefault(); this.move('w'); }
            else if (key === 'arrowright' || key === 'd') { e.preventDefault(); this.move('e'); }
            else if (key === 'enter' || key === ' ' || key === 'e') { e.preventDefault(); this.interact(); }
            else if (key === 'm') { e.preventDefault(); this._game.stateManager.goToState(GameStates.MAP); }
            else if (key === 'b') { e.preventDefault(); this._game.stateManager.goToState(GameStates.BAG); }
            else if (key === 'l') { e.preventDefault(); this._game.stateManager.goToState(GameStates.LOG); }
        });
    }

    private onTapTile(col: number, row: number): void {
        if (this._game.stateManager.currentState !== GameStates.WORLD) return;
        const pCol = this._game.state.playerCol;
        const pRow = this._game.state.playerRow;
        const dc = col - pCol;
        const dr = row - pRow;

        if (dc === 0 && dr === 0) {
            this.interact();
            return;
        }

        if (Math.abs(dc) >= Math.abs(dr)) {
            this.move(dc > 0 ? 'e' : 'w');
        } else {
            this.move(dr > 0 ? 's' : 'n');
        }
    }

    public move(dir: Direction): void {
        if (this._game.stateManager.currentState !== GameStates.WORLD) return;

        const sector = this.getCurrentSector();
        const curCol = this._game.state.playerCol;
        const curRow = this._game.state.playerRow;
        const nextCol = curCol + (dir === 'e' ? 1 : dir === 'w' ? -1 : 0);
        const nextRow = curRow + (dir === 's' ? 1 : dir === 'n' ? -1 : 0);
        const facing = dir === 'w' ? 'left' : dir === 'e' ? 'right' : this._game.state.playerFacing;

        // Crossing sector edge → move to adjacent open-world sector
        if (nextCol < 0 || nextCol >= STAGE_COLS || nextRow < 0 || nextRow >= STAGE_ROWS) {
            const neighbor = getNeighborSector(sector, dir);
            if (!neighbor) {
                this._game.audioManager.playLcdBlockedSound();
                const dirName = dir === 'n' ? 'Norte' : dir === 's' ? 'Sul' : dir === 'e' ? 'Leste' : 'Oeste';
                this._statusOverride = `Sem passagem ao ${dirName}.`;
                this.render();
                return;
            }

            this.enterSector(sector, neighbor, dir, curCol, curRow, facing);
            return;
        }

        // Check objects at target slot
        const activeObjs = this.getActiveObjects(sector);
        const hitObj = activeObjs.find((o) => o.col === nextCol && o.row === nextRow);

        if (hitObj) {
            if (this.isObjectInteractive(sector, hitObj)) {
                this.triggerObject(sector, hitObj);
                return;
            }
            if (hitObj.solid) {
                this._game.audioManager.playLcdBlockedSound();
                this._statusOverride = hitObj.label;
                this.render();
                return;
            }
        }

        this._statusOverride = null;
        this._game.state.setPlayerPosition(nextCol, nextRow, facing, true);
        this._game.audioManager.playLcdStepSound();
        this.render();
    }

    private enterSector(
        fromSector: WorldSector,
        toSector: WorldSector,
        dir: Direction,
        curCol: number,
        curRow: number,
        facing: 'left' | 'right'
    ): void {
        const wasVisited = this._game.state.hasTraversedMapNode(toSector.id);

        this._game.state.markTraversedMapEdge(fromSector.id, toSector.id);
        this._game.state.setCurrentMapNode(toSector.id);

        // Compute entry tile on opposite edge, avoiding any solid prop
        let entryCol = dir === 'e' ? 0 : dir === 'w' ? STAGE_COLS - 1 : curCol;
        let entryRow = dir === 's' ? 0 : dir === 'n' ? STAGE_ROWS - 1 : curRow;

        const targetObjs = this.getActiveObjects(toSector);
        if (targetObjs.some((o) => o.solid && o.col === entryCol && o.row === entryRow)) {
            const safeSlot = this.findNearestFreeSlot(toSector, entryCol, entryRow);
            entryCol = safeSlot.col;
            entryRow = safeSlot.row;
        }

        this._game.state.setPlayerPosition(entryCol, entryRow, facing, false);
        this._game.audioManager.playLcdSectorSound();

        if (!wasVisited) {
            this._game.state.passOneHour();
            this._game.log.addTempLog(`${toSector.name}. Estrada: −${Character.FATIGUE_PER_HOUR}`, LogType.Result);
            this._game.characterManager.getCharactersAlive().forEach((character) => {
                character.walkOneHour();
            });

            if (this._game.stateManager.currentState === GameStates.GAME_OVER) {
                return;
            }
            if (this._game.characterManager.getFirstCharacterDeadAndNotBuried()) {
                this._game.stateManager.goToState(GameStates.RIP);
                return;
            }
        }

        this._statusOverride = `${toSector.name} — ${toSector.subtitle}`;
        this.render();
    }

    private findNearestFreeSlot(sector: WorldSector, prefCol: number, prefRow: number): { col: number; row: number } {
        const objs = this.getActiveObjects(sector);
        let best = { col: 2, row: 1 };
        let bestDist = Infinity;
        for (let r = 0; r < STAGE_ROWS; r++) {
            for (let c = 0; c < STAGE_COLS; c++) {
                if (objs.some((o) => o.solid && o.col === c && o.row === r)) continue;
                const d = Math.abs(c - prefCol) + Math.abs(r - prefRow);
                if (d < bestDist) {
                    bestDist = d;
                    best = { col: c, row: r };
                }
            }
        }
        return best;
    }

    public interact(): void {
        if (this._game.stateManager.currentState !== GameStates.WORLD) return;

        const sector = this.getCurrentSector();
        const target = this.getAdjacentInteractable(sector);

        if (!target) {
            this._game.audioManager.playLcdBlockedSound();
            this._statusOverride = 'Nada ao alcance. Aproxime-se.';
            this.render();
            return;
        }

        this.triggerObject(sector, target);
    }

    private triggerObject(sector: WorldSector, obj: WorldObject): void {
        if (obj.kind === 'sign') {
            this._game.audioManager.playLcdInteractSound();
            this._statusOverride = obj.label;
            this.render();
            return;
        }

        if (obj.kind === 'cache') {
            if (this._game.state.hasLootedCache(obj.id)) return;
            this._game.audioManager.playLcdInteractSound();
            this._game.state.markCacheLooted(obj.id);
            this._game.log.addTempLog(`${sector.name}: ${obj.label}.`, LogType.Result);
            this._game.stateManager.goToState(GameStates.ITEM_PICKER);
            return;
        }

        // Event / Piano / Car-event / Border Gate
        if (sector.eventTitle) {
            const isBorder = sector.kind === 'border';
            if (!isBorder && this._game.state.hasExploredLocation(sector.id)) {
                this._game.audioManager.playLcdBlockedSound();
                this._statusOverride = 'Já vasculhado.';
                this.render();
                return;
            }

            const seeds = new EventSeeds();
            seeds.start();
            const event = seeds.getEventByTitle(sector.eventTitle);
            if (!event) return;

            this._game.audioManager.playLcdInteractSound();
            if (!isBorder) {
                this._game.state.markLocationExplored(sector.id);
            }
            this._game.eventManager.queueEvent(event);
            this._game.stateManager.goToState(GameStates.EVENT);
        }
    }

    private getActiveObjects(sector: WorldSector): WorldObject[] {
        return sector.objects.filter((obj) => {
            if (obj.kind === 'cache' && this._game.state.hasLootedCache(obj.id)) {
                return false;
            }
            if (obj.kind === 'event' && this._game.state.hasExploredLocation(sector.id)) {
                return false;
            }
            return true;
        });
    }

    private isObjectInteractive(sector: WorldSector, obj: WorldObject): boolean {
        if (obj.kind === 'sign') return true;
        if (obj.kind === 'cache') return !this._game.state.hasLootedCache(obj.id);
        if (obj.kind === 'gate') return true;
        if (obj.kind === 'event' || obj.kind === 'piano' || (obj.kind === 'car' && sector.id === 'g1')) {
            return Boolean(sector.eventTitle) && !this._game.state.hasExploredLocation(sector.id);
        }
        return false;
    }

    private getAdjacentInteractable(sector: WorldSector): WorldObject | null {
        const pCol = this._game.state.playerCol;
        const pRow = this._game.state.playerRow;
        const active = this.getActiveObjects(sector);

        return (
            active.find((obj) => {
                if (!this.isObjectInteractive(sector, obj)) return false;
                const dist = Math.abs(obj.col - pCol) + Math.abs(obj.row - pRow);
                return dist <= 1;
            }) ?? null
        );
    }

    private renderLcdOnly(): void {
        const sector = this.getCurrentSector();
        const activeObjects = this.getActiveObjects(sector);
        const adjacent = this.getAdjacentInteractable(sector);

        this._renderer.render({
            sector,
            playerCol: this._game.state.playerCol,
            playerRow: this._game.state.playerRow,
            prevCol: this._game.state.prevCol,
            prevRow: this._game.state.prevRow,
            playerFacing: this._game.state.playerFacing,
            characters: this._game.characters,
            hasItems: !this._game.bagManager.isEmpty(),
            day: this._game.state.currentDay,
            timeLabel: this._game.state.clock.showTime().replace(/\s*(AM|PM)/i, ''),
            tick: this._tick,
            activeObjects,
            eventResolved: this._game.state.hasExploredLocation(sector.id),
            canInteract: adjacent !== null,
        });
    }

    public render(): void {
        const sector = this.getCurrentSector();
        const adjacent = this.getAdjacentInteractable(sector);

        this.renderLcdOnly();

        // Status ticker below LCD
        if (adjacent) {
            const verb = adjacent.kind === 'cache'
                ? 'VASCULHAR'
                : adjacent.kind === 'gate'
                    ? 'CRUZAR'
                    : adjacent.kind === 'sign'
                        ? 'LER'
                        : 'EXAMINAR';
            this._statusLine.textContent = `[A] ${verb}: ${adjacent.label}`;
            this._actionBtn.textContent = verb;
            this._actionBtn.classList.add('lcd-action-btn--ready');
        } else {
            this._statusLine.textContent = this._statusOverride ?? `${sector.name} · ${sector.subtitle}`;
            this._actionBtn.textContent = 'EXAMINAR';
            this._actionBtn.classList.remove('lcd-action-btn--ready');
        }

        // Bag button label
        const qty = this._game.bagManager.showQuantityOfItems();
        this._bagBtn.textContent = qty > 0 ? `BOLSA (${qty})` : 'BOLSA';

        // Compact 4-character sanity strip
        this._familyStrip.innerHTML = this._game.characters
            .map((c) => {
                if (c.isDead) {
                    return `<div class="fam-pill fam-pill--dead"><span>${c.name.slice(0, 3)}</span><span>✝</span></div>`;
                }
                const cls = c.sanity <= 25 ? 'critical' : c.sanity <= 50 ? 'warn' : 'ok';
                const aff = c.hasAffliction() ? '!' : '';
                return `
                    <div class="fam-pill fam-pill--${cls}">
                        <span class="fam-pill-name">${c.name.slice(0, 3)}${aff}</span>
                        <span class="fam-pill-val">${c.sanity}%</span>
                    </div>
                `;
            })
            .join('');

        // Live 5x4 mini-radar in handheld casing
        const radarDots: string[] = [];
        for (let y = 0; y < WORLD_ROWS; y++) {
            for (let x = 0; x < WORLD_COLS; x++) {
                const s = getSectorAt(x, y);
                if (!s) continue;
                const isCur = s.id === sector.id;
                const isVis = this._game.state.hasTraversedMapNode(s.id);
                const isBorder = s.kind === 'border';
                const cls = isCur
                    ? 'mini-dot mini-dot--cur'
                    : isBorder
                        ? 'mini-dot mini-dot--border'
                        : isVis
                            ? 'mini-dot mini-dot--vis'
                            : 'mini-dot';
                radarDots.push(`<span class="${cls}" title="${s.name}"></span>`);
            }
        }
        this._minimap.innerHTML = radarDots.join('');
    }
}
