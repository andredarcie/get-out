import { STAGE_COLS, STAGE_ROWS, WorldObject, WorldObjectKind, WorldSector } from './WorldMap';
import { Character } from '../entities/Character';

export interface LcdRenderState {
    sector: WorldSector;
    playerCol: number;
    playerRow: number;
    prevCol: number;
    prevRow: number;
    playerFacing: 'left' | 'right';
    characters: Character[];
    hasItems: boolean;
    day: number;
    timeLabel: string;
    tick: number;
    activeObjects: WorldObject[];
    eventResolved: boolean;
    canInteract: boolean;
}

const COL_X = [52, 106, 160, 214, 268];
const ROW_Y = [114, 150, 186];
const ROW_SCALE = [0.84, 0.94, 1.04];

export class LcdRenderer {
    private _container: HTMLElement;
    private _svg: SVGSVGElement | null = null;
    private _onTileTap?: (col: number, row: number) => void;

    constructor(container: HTMLElement, onTileTap?: (col: number, row: number) => void) {
        this._container = container;
        this._onTileTap = onTileTap;
        this.mount();
    }

    private mount(): void {
        this._container.innerHTML = this.buildStaticLcdSvg();
        this._svg = this._container.querySelector('svg');

        if (this._svg && this._onTileTap) {
            this._svg.querySelectorAll<SVGGElement>('[data-tap-tile]').forEach((el) => {
                el.addEventListener('click', () => {
                    const col = Number(el.dataset.col);
                    const row = Number(el.dataset.row);
                    this._onTileTap?.(col, row);
                });
            });
        }
    }

    public render(state: LcdRenderState): void {
        if (!this._svg) return;

        // 1. Reset all dynamic segments to ghost (off)
        this._svg.querySelectorAll('.seg').forEach((el) => el.classList.remove('on'));

        // 2. Top LCD HUD segments
        this.setText('lcd-clock-text', `D${state.day} ${state.timeLabel}`);
        this.setText('lcd-sector-text', state.sector.shortName);

        const aliveCount = state.characters.filter((c) => !c.isDead).length;
        const anyCritical = state.characters.some((c) => !c.isDead && (c.sanity <= 30 || c.hasAffliction()));

        state.characters.forEach((char, idx) => {
            const on = !char.isDead && (!(char.sanity <= 25 || char.hasAffliction()) || state.tick % 2 === 0);
            this.setSeg(`hud-fam-${idx}`, on);
        });

        this.setSeg('hud-bag', state.hasItems);
        this.setSeg('hud-warn', anyCritical && state.tick % 2 === 0);
        this.setSeg('hud-action', state.canInteract && state.tick % 2 === 0);

        // 3. Skyline landmark segment
        this.setSeg(`lm-${state.sector.landmark}`, true);

        // 4. Ambient sky/weather segments (Game & Watch rhythmic tick)
        const snowFrame = state.tick % 3;
        this.setSeg(`amb-snow-${snowFrame}`, true);

        if (state.sector.danger >= 1) {
            this.setSeg(`amb-crow-${state.tick % 2}`, true);
        }
        if (state.sector.danger >= 2) {
            this.setSeg(`amb-threat-${state.tick % 2}`, true);
        }

        // 5. Directional exit arrows
        this.setSeg('exit-n', state.sector.exits.n);
        this.setSeg('exit-s', state.sector.exits.s);
        this.setSeg('exit-w', state.sector.exits.w);
        this.setSeg('exit-e', state.sector.exits.e);

        // 6. Player & family follower segments
        const pId = `player-${state.playerCol}-${state.playerRow}`;
        this.setSeg(pId, true);

        if (aliveCount > 1 && (state.prevCol !== state.playerCol || state.prevRow !== state.playerRow)) {
            this.setSeg(`family-${state.prevCol}-${state.prevRow}`, true);
        }

        // 7. World objects (props, event anomalies, supply caches)
        for (const obj of state.activeObjects) {
            const segId = `prop-${obj.kind}-${obj.col}-${obj.row}`;
            const isEventPulse = (obj.kind === 'event' || obj.kind === 'piano' || obj.kind === 'gate') && !state.eventResolved;
            const isCachePulse = obj.kind === 'cache';

            if (isEventPulse) {
                this.setSeg(segId, true);
                this.setSeg(`alert-${obj.col}-${obj.row}`, state.tick % 2 === 0);
            } else if (isCachePulse) {
                this.setSeg(segId, true);
                this.setSeg(`alert-${obj.col}-${obj.row}`, state.tick % 2 === 0);
            } else {
                this.setSeg(segId, true);
            }
        }
    }

    private setSeg(id: string, on: boolean): void {
        const el = this._svg?.querySelector(`[data-seg="${id}"]`);
        if (el) {
            el.classList.toggle('on', on);
        }
    }

    private setText(id: string, text: string): void {
        const el = this._svg?.querySelector(`[data-lcd-text="${id}"]`);
        if (el) {
            el.textContent = text;
        }
    }

    private buildStaticLcdSvg(): string {
        return `
        <svg class="lcd-svg" viewBox="0 0 320 216" role="img" aria-label="Tela LCD segmentada de Get Out">
            <!-- Glass subtle horizon & lane dividers -->
            <line x1="8" y1="24" x2="312" y2="24" class="lcd-rule" />
            <line x1="8" y1="84" x2="312" y2="84" class="lcd-rule" />
            <line x1="22" y1="132" x2="298" y2="132" class="lcd-lane-rule" />
            <line x1="22" y1="168" x2="298" y2="168" class="lcd-lane-rule" />

            <!-- TOP LCD STATUS BAR -->
            <g class="lcd-hud">
                <text x="10" y="16" class="lcd-readout" data-lcd-text="lcd-clock-text">D1 08:00</text>
                <text x="152" y="16" text-anchor="middle" class="lcd-readout lcd-readout--sector" data-lcd-text="lcd-sector-text">ESTAÇÃO</text>

                <!-- 4 Family life segments (always ghosted when off) -->
                <g transform="translate(226, 6)">
                    ${[0, 1, 2, 3].map((i) => `
                        <g class="seg" data-seg="hud-fam-${i}" transform="translate(${i * 12}, 0)">
                            <circle cx="4" cy="3.5" r="2.5" />
                            <path d="M1 12 C1 8 7 8 7 12 Z" />
                        </g>
                    `).join('')}
                </g>

                <!-- Bag icon segment -->
                <g class="seg" data-seg="hud-bag" transform="translate(280, 6)">
                    <rect x="1" y="4" width="9" height="8" rx="1" />
                    <path d="M3.5 4 V2.2 C3.5 1.5 7.5 1.5 7.5 2.2 V4" fill="none" stroke="currentColor" stroke-width="1.4" />
                </g>

                <!-- Warning triangle segment -->
                <g class="seg" data-seg="hud-warn" transform="translate(296, 6)">
                    <path d="M6 1 L11.5 11.5 L0.5 11.5 Z" fill="none" stroke="currentColor" stroke-width="1.5" />
                    <rect x="5.3" y="4.5" width="1.4" height="3.6" />
                    <rect x="5.3" y="9" width="1.4" height="1.4" />
                </g>
            </g>

            <!-- SKYLINE LANDMARK SEGMENTS (all pre-etched in glass) -->
            <g class="lcd-skyline">
                ${this.buildLandmarkSegments()}
            </g>

            <!-- AMBIENT SKY / WEATHER SEGMENTS -->
            <g class="lcd-ambient">
                ${this.buildAmbientSegments()}
            </g>

            <!-- INTERACT PROMPT SEGMENT -->
            <g class="seg" data-seg="hud-action" transform="translate(256, 28)">
                <rect x="0" y="0" width="54" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
                <text x="27" y="11" text-anchor="middle" class="lcd-badge-text">[A] VER</text>
            </g>

            <!-- DIRECTIONAL EXIT ARROWS -->
            <g class="lcd-exits">
                <g class="seg" data-seg="exit-n" transform="translate(160, 91)">
                    <polygon points="0,-5 6,3 -6,3" />
                </g>
                <g class="seg" data-seg="exit-s" transform="translate(160, 207)">
                    <polygon points="0,5 6,-3 -6,-3" />
                </g>
                <g class="seg" data-seg="exit-w" transform="translate(13, 150)">
                    <polygon points="-5,0 3,-6 3,6" />
                </g>
                <g class="seg" data-seg="exit-e" transform="translate(307, 150)">
                    <polygon points="5,0 -3,-6 -3,6" />
                </g>
            </g>

            <!-- 5x3 WALKABLE STAGE SEGMENTS (all positions pre-etched) -->
            <g class="lcd-stage">
                ${this.buildStageSegments()}
            </g>
        </svg>`;
    }

    private buildLandmarkSegments(): string {
        return `
            <!-- Station: canopy + clock + tracks -->
            <g class="seg" data-seg="lm-station">
                <path d="M24 82 V58 L56 48 L120 48 L120 82 H112 V56 H32 V82 Z" />
                <rect x="64" y="34" width="16" height="14" />
                <circle cx="72" cy="41" r="4" class="lcd-cutout" />
                <line x1="126" y1="78" x2="292" y2="78" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4" />
                <rect x="148" y="64" width="46" height="14" rx="2" />
                <rect x="154" y="68" width="8" height="5" class="lcd-cutout" />
                <rect x="167" y="68" width="8" height="5" class="lcd-cutout" />
                <rect x="180" y="68" width="8" height="5" class="lcd-cutout" />
            </g>

            <!-- Hospital / Maternity: building + medical cross -->
            <g class="seg" data-seg="lm-hospital">
                <rect x="28" y="36" width="92" height="46" />
                <rect x="68" y="42" width="12" height="4" class="lcd-cutout" />
                <rect x="72" y="38" width="4" height="12" class="lcd-cutout" />
                <rect x="36" y="54" width="10" height="8" class="lcd-cutout" />
                <rect x="52" y="54" width="10" height="8" class="lcd-cutout" />
                <rect x="86" y="54" width="10" height="8" class="lcd-cutout" />
                <rect x="102" y="54" width="10" height="8" class="lcd-cutout" />
                <rect x="68" y="66" width="12" height="16" class="lcd-cutout" />
            </g>

            <!-- Soviet Apartment Blocks / Post Office / Casa 17 -->
            <g class="seg" data-seg="lm-blocks">
                <rect x="18" y="34" width="44" height="48" />
                <rect x="68" y="42" width="52" height="40" />
                <rect x="128" y="30" width="38" height="52" />
                ${[24, 36, 48].map((x) => [40, 52, 64].map((y) => `<rect x="${x}" y="${y}" width="6" height="6" class="lcd-cutout" />`).join('')).join('')}
                ${[76, 90, 104].map((x) => [48, 60].map((y) => `<rect x="${x}" y="${y}" width="8" height="6" class="lcd-cutout" />`).join('')).join('')}
                ${[134, 148].map((x) => [36, 48, 60].map((y) => `<rect x="${x}" y="${y}" width="8" height="6" class="lcd-cutout" />`).join('')).join('')}
            </g>

            <!-- School / Creche / Jardim -->
            <g class="seg" data-seg="lm-school">
                <polygon points="32,52 76,34 120,52" />
                <rect x="38" y="52" width="76" height="30" />
                <rect x="48" y="58" width="12" height="10" class="lcd-cutout" />
                <rect x="92" y="58" width="12" height="10" class="lcd-cutout" />
                <rect x="70" y="62" width="12" height="20" class="lcd-cutout" />
                <!-- Abandoned swing frame -->
                <path d="M138 82 L148 56 L158 82 M148 56 H178 L188 82 M178 56 L168 82" fill="none" stroke="currentColor" stroke-width="2" />
                <line x1="160" y1="56" x2="160" y2="74" stroke="currentColor" stroke-width="1.5" />
                <line x1="166" y1="56" x2="166" y2="74" stroke="currentColor" stroke-width="1.5" />
            </g>

            <!-- Pool Lazurna -->
            <g class="seg" data-seg="lm-pool">
                <rect x="26" y="42" width="108" height="40" />
                <rect x="34" y="48" width="22" height="18" class="lcd-cutout" />
                <rect x="64" y="48" width="22" height="18" class="lcd-cutout" />
                <rect x="94" y="48" width="22" height="18" class="lcd-cutout" />
                <!-- Diving platform -->
                <path d="M150 82 V46 H174 M150 60 H168" fill="none" stroke="currentColor" stroke-width="2.5" />
            </g>

            <!-- Pharmacy -->
            <g class="seg" data-seg="lm-pharmacy">
                <rect x="34" y="44" width="84" height="38" />
                <rect x="42" y="54" width="28" height="16" class="lcd-cutout" />
                <rect x="86" y="56" width="18" height="26" class="lcd-cutout" />
                <rect x="64" y="30" width="24" height="14" rx="1" />
                <rect x="71" y="35" width="10" height="4" class="lcd-cutout" />
                <rect x="74" y="32" width="4" height="10" class="lcd-cutout" />
            </g>

            <!-- Park / Dead Forest -->
            <g class="seg" data-seg="lm-park">
                <path d="M36 82 V50 M36 62 L24 52 M36 58 L48 48 M36 68 L48 62" fill="none" stroke="currentColor" stroke-width="2.5" />
                <path d="M92 82 V42 M92 56 L78 44 M92 52 L106 42 M92 66 L78 58" fill="none" stroke="currentColor" stroke-width="2.5" />
                <path d="M152 82 V54 M152 64 L142 54 M152 60 L164 52" fill="none" stroke="currentColor" stroke-width="2.2" />
                <path d="M196 82 V48 H206 M206 48 V53" fill="none" stroke="currentColor" stroke-width="2" />
            </g>

            <!-- Pripyat Ferris Wheel -->
            <g class="seg" data-seg="lm-ferris">
                <circle cx="196" cy="54" r="22" fill="none" stroke="currentColor" stroke-width="2.2" />
                <circle cx="196" cy="54" r="14" fill="none" stroke="currentColor" stroke-width="1.2" />
                <line x1="196" y1="32" x2="196" y2="76" stroke="currentColor" stroke-width="1.3" />
                <line x1="174" y1="54" x2="218" y2="54" stroke="currentColor" stroke-width="1.3" />
                <line x1="180" y1="38" x2="212" y2="70" stroke="currentColor" stroke-width="1.3" />
                <line x1="212" y1="38" x2="180" y2="70" stroke="currentColor" stroke-width="1.3" />
                <path d="M196 54 L182 82 M196 54 L210 82" fill="none" stroke="currentColor" stroke-width="2.4" />
                <rect x="193" y="29" width="6" height="4" />
                <rect x="216" y="52" width="5" height="5" />
                <rect x="171" y="52" width="5" height="5" />
            </g>

            <!-- Railway Bridge / Viaduct -->
            <g class="seg" data-seg="lm-bridge">
                <path d="M16 68 H248 M28 68 L44 50 L60 68 L76 50 L92 68 L108 50 L124 68 L140 50 L156 68 L172 50 L188 68" fill="none" stroke="currentColor" stroke-width="2" />
                <line x1="44" y1="50" x2="172" y2="50" stroke="currentColor" stroke-width="2" />
                <rect x="34" y="68" width="8" height="14" />
                <rect x="112" y="68" width="8" height="14" />
                <rect x="184" y="68" width="8" height="14" />
            </g>

            <!-- Palace of Culture Energetik -->
            <g class="seg" data-seg="lm-palace">
                <polygon points="36,46 106,32 176,46" />
                <rect x="42" y="46" width="128" height="6" />
                <rect x="48" y="52" width="8" height="30" />
                <rect x="70" y="52" width="8" height="30" />
                <rect x="92" y="52" width="8" height="30" />
                <rect x="114" y="52" width="8" height="30" />
                <rect x="136" y="52" width="8" height="30" />
                <rect x="158" y="52" width="8" height="30" />
                <rect x="38" y="78" width="136" height="4" />
            </g>

            <!-- Northern Border: Watchtower, Fence, Frozen River -->
            <g class="seg" data-seg="lm-border">
                <!-- Watchtower -->
                <rect x="218" y="34" width="22" height="12" />
                <rect x="222" y="37" width="14" height="5" class="lcd-cutout" />
                <path d="M222 46 L216 82 M236 46 L242 82 M219 62 H239 M217 72 H241" fill="none" stroke="currentColor" stroke-width="2" />
                <!-- Barbed wire fence -->
                <path d="M16 74 H212 M24 82 V60 M56 82 V60 M88 82 V60 M120 82 V60 M152 82 V60 M184 82 V60" fill="none" stroke="currentColor" stroke-width="1.8" />
                <path d="M16 62 L212 62" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4" />
                <!-- Frozen river horizon lines -->
                <path d="M250 76 Q266 72 282 76 T310 76" fill="none" stroke="currentColor" stroke-width="1.8" />
            </g>
        `;
    }

    private buildAmbientSegments(): string {
        return `
            <!-- 3 alternating LCD snow frames -->
            <g class="seg" data-seg="amb-snow-0">
                <rect x="28" y="32" width="3" height="3" />
                <rect x="112" y="40" width="3" height="3" />
                <rect x="204" y="34" width="3" height="3" />
                <rect x="276" y="56" width="3" height="3" />
                <rect x="78" y="72" width="3" height="3" />
            </g>
            <g class="seg" data-seg="amb-snow-1">
                <rect x="24" y="46" width="3" height="3" />
                <rect x="108" y="54" width="3" height="3" />
                <rect x="200" y="48" width="3" height="3" />
                <rect x="272" y="68" width="3" height="3" />
                <rect x="148" y="38" width="3" height="3" />
            </g>
            <g class="seg" data-seg="amb-snow-2">
                <rect x="20" y="60" width="3" height="3" />
                <rect x="104" y="68" width="3" height="3" />
                <rect x="196" y="62" width="3" height="3" />
                <rect x="268" y="78" width="3" height="3" />
                <rect x="144" y="52" width="3" height="3" />
            </g>

            <!-- Circling crow (2-frame LCD flap) -->
            <g class="seg" data-seg="amb-crow-0" transform="translate(232, 34)">
                <path d="M0 6 Q5 0 10 5 Q15 0 20 6" fill="none" stroke="currentColor" stroke-width="2" />
            </g>
            <g class="seg" data-seg="amb-crow-1" transform="translate(242, 42)">
                <path d="M0 2 Q5 7 10 4 Q15 7 20 2" fill="none" stroke="currentColor" stroke-width="2" />
            </g>

            <!-- Danger searchlight / watching eyes -->
            <g class="seg" data-seg="amb-threat-0" transform="translate(264, 52)">
                <ellipse cx="6" cy="5" rx="4" ry="2.2" />
                <ellipse cx="18" cy="5" rx="4" ry="2.2" />
            </g>
            <g class="seg" data-seg="amb-threat-1" transform="translate(256, 64)">
                <polygon points="0,16 24,0 38,16" opacity="0.55" />
            </g>
        `;
    }

    private buildStageSegments(): string {
        const parts: string[] = [];

        for (let row = 0; row < STAGE_ROWS; row++) {
            for (let col = 0; col < STAGE_COLS; col++) {
                const cx = COL_X[col];
                const cy = ROW_Y[row];
                const sc = ROW_SCALE[row];
                const stride = (col + row) % 2 === 0;

                parts.push(`
                    <g transform="translate(${cx}, ${cy}) scale(${sc})">
                        <!-- Tap target for mobile touch walking -->
                        <rect x="-24" y="-17" width="48" height="34" fill="transparent"
                              class="lcd-tap-zone" data-tap-tile="1" data-col="${col}" data-row="${row}" />

                        <!-- Subtle footpad marker -->
                        <ellipse cx="0" cy="13" rx="11" ry="2.5" class="lcd-pad" />

                        <!-- Pre-etched Player Silhouette (Dmytro) -->
                        <g class="seg" data-seg="player-${col}-${row}">
                            <!-- Head & winter hood -->
                            <circle cx="0" cy="-12" r="4.5" />
                            <!-- Backpack -->
                            <rect x="-8" y="-7" width="4.5" height="10" rx="1" />
                            <!-- Winter coat torso -->
                            <path d="M-4.5 -7 H4.5 L6 5 H-5 Z" />
                            <!-- Legs (alternating stride per slot) -->
                            ${stride
                                ? `<path d="M-3 5 L-6 13 M3 5 L5 13" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />`
                                : `<path d="M-2 5 L-2 13 M2 5 L6 12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />`
                            }
                            <!-- Arm holding flashlight/lantern -->
                            <path d="M4 -5 L9 -2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </g>

                        <!-- Pre-etched Family Follower Silhouette (trailing in previous slot) -->
                        <g class="seg" data-seg="family-${col}-${row}">
                            <circle cx="-6" cy="-7" r="3" />
                            <path d="M-9 -3 H-3 L-2 7 H-10 Z" />
                            <circle cx="4" cy="-3" r="2.4" />
                            <path d="M1.5 0 H6.5 L7 8 H1 Z" />
                            <circle cx="11" cy="-2" r="2" />
                            <path d="M9 1 H13 L13.5 8 H8.5 Z" />
                        </g>

                        <!-- Pre-etched Interactive / Scenery Prop Segments -->
                        ${this.buildSlotProps(col, row)}
                    </g>
                `);
            }
        }

        return parts.join('');
    }

    private buildSlotProps(col: number, row: number): string {
        // Keep the glass authentically populated without overcrowding every tile:
        // Event anomaly & cache & rubble/car/tree/sign/piano/gate only etched where used or as classic slots
        const kinds: WorldObjectKind[] = ['event', 'cache', 'rubble', 'car', 'tree', 'sign', 'piano', 'gate'];
        const rendered: string[] = [];

        // Always etch the pulsing '!' alert marker above event/cache slots
        rendered.push(`
            <g class="seg" data-seg="alert-${col}-${row}" transform="translate(0, -20)">
                <rect x="-1.5" y="-5" width="3" height="6" />
                <rect x="-1.5" y="2.5" width="3" height="2.5" />
            </g>
        `);

        for (const kind of kinds) {
            // Only etch heavy props where they can exist in the world, keeping ghost clutter balanced & crisp
            if (!this.shouldEtchProp(kind, col, row)) continue;

            rendered.push(`
                <g class="seg" data-seg="prop-${kind}-${col}-${row}">
                    ${this.getPropSvg(kind)}
                </g>
            `);
        }

        return rendered.join('');
    }

    private shouldEtchProp(kind: WorldObjectKind, col: number, row: number): boolean {
        if (kind === 'event') return row === 1 && (col === 1 || col === 2 || col === 3);
        if (kind === 'cache') return (col === 0 && row === 0) || (col === 1 && row === 0) || (col === 3 && row === 0) || (col === 3 && row === 1);
        if (kind === 'rubble') return (col === 0 && row === 0) || (col === 4 && row === 0) || (col === 1 && row === 0) || (col === 0 && row === 2) || (col === 1 && row === 2) || (col === 3 && row === 2) || (col === 4 && row === 2);
        if (kind === 'car') return (col === 2 && row === 1) || (col === 0 && row === 2) || (col === 4 && row === 2);
        if (kind === 'tree') return (col === 0 && row === 0) || (col === 3 && row === 0) || (col === 0 && row === 2) || (col === 1 && row === 2) || (col === 4 && row === 2);
        if (kind === 'sign') return (col === 1 && row === 0) || (col === 3 && row === 0);
        if (kind === 'piano') return col === 2 && row === 0;
        if (kind === 'gate') return col === 2 && row === 0;
        return false;
    }

    private getPropSvg(kind: WorldObjectKind): string {
        switch (kind) {
            case 'event':
                return `
                    <path d="M-9 10 L-7 -6 L0 -12 L7 -6 L9 10 Z" fill="none" stroke="currentColor" stroke-width="2" />
                    <circle cx="-3" cy="-2" r="1.6" />
                    <circle cx="3" cy="-2" r="1.6" />
                    <path d="M-4 5 H4" stroke="currentColor" stroke-width="1.8" />
                `;
            case 'cache':
                return `
                    <rect x="-10" y="-4" width="20" height="14" rx="1.5" />
                    <path d="M-4 -4 V-7 H4 V-4" fill="none" stroke="currentColor" stroke-width="1.8" />
                    <rect x="-4" y="1.5" width="8" height="2.4" class="lcd-cutout" />
                    <rect x="-1.2" y="-1.3" width="2.4" height="8" class="lcd-cutout" />
                `;
            case 'rubble':
                return `
                    <polygon points="-13,11 -8,-2 -1,3 4,-5 13,11" />
                    <rect x="-6" y="4" width="4" height="3" class="lcd-cutout" />
                `;
            case 'car':
                return `
                    <path d="M-15 6 L-13 0 L-7 -6 H6 L11 0 L15 2 V8 H-15 Z" />
                    <rect x="-6" y="-4" width="5" height="4" class="lcd-cutout" />
                    <rect x="1" y="-4" width="5" height="4" class="lcd-cutout" />
                    <circle cx="-9" cy="9" r="3.5" />
                    <circle cx="9" cy="9" r="3.5" />
                `;
            case 'tree':
                return `
                    <path d="M0 11 V-12 M0 -4 L-9 -10 M0 -7 L8 -12 M0 2 L-8 -2 M0 1 L9 -3"
                          fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                `;
            case 'sign':
                return `
                    <line x1="0" y1="11" x2="0" y2="-11" stroke="currentColor" stroke-width="2.4" />
                    <polygon points="-10,-9 8,-9 12,-5 8,-1 -10,-1" />
                `;
            case 'piano':
                return `
                    <rect x="-12" y="-9" width="24" height="19" rx="1" />
                    <rect x="-9" y="1" width="18" height="4" class="lcd-cutout" />
                    <line x1="-5" y1="1" x2="-5" y2="3.5" stroke="currentColor" stroke-width="1.4" />
                    <line x1="0" y1="1" x2="0" y2="3.5" stroke="currentColor" stroke-width="1.4" />
                    <line x1="5" y1="1" x2="5" y2="3.5" stroke="currentColor" stroke-width="1.4" />
                `;
            case 'gate':
                return `
                    <rect x="-15" y="-10" width="4" height="21" />
                    <rect x="11" y="-10" width="4" height="21" />
                    <line x1="-13" y1="-3" x2="13" y2="-8" stroke="currentColor" stroke-width="3" />
                    <line x1="-13" y1="4" x2="13" y2="4" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" />
                `;
        }
    }
}
