import { Game } from '../Game';
import { GameStates } from '../enums/GameStates';
import {
    WORLD_COLS,
    WORLD_ROWS,
    WORLD_SECTORS,
    WorldSector,
    getSectorAt,
    getSectorById,
} from '../world/WorldMap';

export const MAP_TOTAL_DEPTH = WORLD_SECTORS.length;

export class MapManager {
    private readonly _game: Game;
    private readonly _pageTitle: HTMLElement;
    private readonly _pageContent: HTMLElement;
    private readonly _pageActions: HTMLElement;
    private readonly _backButton: HTMLButtonElement;
    private _inspectedSectorId: string | null = null;

    constructor() {
        this._game = Game.getInstance();
        this._pageTitle = document.getElementById('map-page-title')!;
        this._pageContent = document.getElementById('map-page-content')!;
        this._pageActions = document.getElementById('map-page-actions')!;
        this._backButton = document.getElementById('map-back-btn') as HTMLButtonElement;
        this._backButton.addEventListener('click', () => this.onBack());
    }

    public get totalSteps(): number {
        return MAP_TOTAL_DEPTH;
    }

    public getCurrentDepth(): number {
        return this._game.state.visitedSectorsCount;
    }

    public start(): void {
        this._game.audioManager.playMapOpenSound();
        this._inspectedSectorId = this._game.state.currentMapNodeId;
        this._pageTitle.textContent = 'Mapa.';
        this.renderMap();
        this._pageActions.style.display = 'block';
    }

    private onBack(): void {
        this._game.audioManager.playButtonSound();
        this._game.stateManager.goToState(GameStates.WORLD);
    }

    private renderMap(): void {
        const currentId = this._game.state.currentMapNodeId;
        const inspected = getSectorById(this._inspectedSectorId ?? currentId) ?? getSectorById(currentId)!;
        const visitedCount = this._game.state.visitedSectorsCount;

        const cells: string[] = [];
        for (let y = 0; y < WORLD_ROWS; y++) {
            for (let x = 0; x < WORLD_COLS; x++) {
                const sector = getSectorAt(x, y);
                if (!sector) continue;
                cells.push(this.buildCellMarkup(sector, currentId, inspected.id));
            }
        }

        const inspectedVisited = this._game.state.hasTraversedMapNode(inspected.id);
        const inspectedCleared = this._game.state.hasExploredLocation(inspected.id);
        const inspectedName = inspectedVisited || inspected.kind === 'border' ? inspected.name : 'Setor desconhecido';
        const inspectedStatus = inspected.id === currentId
            ? 'VOCÊ ESTÁ AQUI'
            : inspected.kind === 'border'
                ? 'OBJETIVO · NORTE'
                : inspected.kind === 'refuge' && inspectedVisited
                    ? 'REFÚGIO'
                    : !inspectedVisited
                        ? 'NÃO EXPLORADO'
                        : inspectedCleared || !inspected.eventTitle
                            ? 'PERCORRIDO'
                            : 'EVENTO ATIVO (!)';

        this._pageContent.innerHTML = `
            <div class="lcd-map-bezel">
                <div class="lcd-map-topbar">
                    <span>PRIPYAT · 2022</span>
                    <span>${visitedCount}/${WORLD_SECTORS.length} SETORES</span>
                </div>
                <div class="lcd-map-grid">
                    ${cells.join('')}
                </div>
                <div class="lcd-map-inspector">
                    <div class="lcd-map-inspector-name">${inspectedName}</div>
                    <div class="lcd-map-inspector-meta">${inspectedStatus}</div>
                </div>
            </div>
            <div class="lcd-map-legend">
                <span>■ VOCÊ</span>
                <span>! EVENTO</span>
                <span>★ REFÚGIO</span>
                <span>▲ FRONTEIRA</span>
            </div>
        `;

        this._pageContent.querySelectorAll<HTMLButtonElement>('[data-sector-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.sectorId;
                if (!id) return;
                this._game.audioManager.playLcdStepSound();
                this._inspectedSectorId = id;
                this.renderMap();
            });
        });
    }

    private buildCellMarkup(sector: WorldSector, currentId: string, inspectedId: string): string {
        const isCurrent = sector.id === currentId;
        const isInspected = sector.id === inspectedId;
        const isVisited = this._game.state.hasTraversedMapNode(sector.id);
        const isCleared = this._game.state.hasExploredLocation(sector.id);
        const hasPendingEvent = Boolean(sector.eventTitle) && !isCleared && sector.kind !== 'border';

        let glyph = '·';
        if (isCurrent) glyph = '■';
        else if (sector.kind === 'border') glyph = '▲';
        else if (sector.kind === 'refuge' && isVisited) glyph = '★';
        else if (isVisited && hasPendingEvent) glyph = '!';
        else if (isVisited) glyph = '□';

        const classes = [
            'lcd-map-cell',
            isCurrent ? 'lcd-map-cell--current' : '',
            isVisited ? 'lcd-map-cell--visited' : 'lcd-map-cell--ghost',
            sector.kind === 'border' ? 'lcd-map-cell--border' : '',
            isInspected ? 'lcd-map-cell--selected' : '',
        ].filter(Boolean).join(' ');

        const shortLabel = isVisited || sector.kind === 'border' ? sector.shortName : '???';

        return `
            <button class="${classes}" data-sector-id="${sector.id}" aria-label="${sector.name}">
                <span class="lcd-map-glyph">${glyph}</span>
                <span class="lcd-map-code">${shortLabel}</span>
            </button>
        `;
    }
}
