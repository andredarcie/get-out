import { repeat } from './Print';
import type { Cell } from './Tactics';
import { STAGE_COLS, STAGE_ROWS, WORLD_COLS, WorldSector } from './WorldMap';

export const cellSize = 60;
const width = STAGE_COLS * cellSize;
const height = STAGE_ROWS * cellSize;
const left = (800 - width) / 2;
const top = 80;
export const atCell = ({ col, row }: Cell) =>
    `translate(${left + (col + 0.5) * cellSize} ${top + (row + 0.5) * cellSize})`;

// Fixed printing behind the moving segments. All coordinates here are local to the playing field.
const plates = `<defs>
    <clipPath id="yard"><path d="M-70 0H730V420H-70Z"/></clipPath>
    <clipPath id="field"><rect width="${width}" height="${height}"/></clipPath>
    <radialGradient id="lamp">
      <stop stop-color="#ffdf90" stop-opacity=".84"/>
      <stop offset="1" stop-color="#ffcf77" stop-opacity="0"/>
    </radialGradient>
    <pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M-1 1l2-2m-2 8 8-8m-2 8 2-2" stroke="#222f28" stroke-width="1.6"/>
    </pattern>
    <pattern id="survey" patternUnits="userSpaceOnUse" width="60" height="60">
      <path d="M0 60V0H60V60Z" stroke="#24342c" stroke-opacity=".58" stroke-width="1.6" fill="none"/>
      <path d="M0 5V0H5m50 0h5v5m0 50v5h-5M0 55v5h5" stroke="#233029" stroke-width="3" fill="none"/>
    </pattern>
    <pattern id="scree" width="127" height="89" patternUnits="userSpaceOnUse">
      <path d="M14 9l3-2h4l-1 2zM9 15h4v2H9zm77 32h4l3 3h-6zM54 56h4v2h-4zm49-40h2v3h-2zM11 76h6l4 3H10zm54-53 3-4h5l-4 4zM79 78h5v2h-5z" fill="#263930"/>
      <path d="M33 33l10-4 16 3-14-1zm23 32 4-4 6 1 2 3zm51-49h7l-2-3h-4zM2 56h6v2H2zm95 18 4-3 4 3z" fill="#f4f1cc"/>
      <path d="M22 63l11-11 6 1-4-12 3-4m0 15 17 6m39-45 5 6 4 1 6 8" stroke="#314237" fill="none"/>
    </pattern>
    <g id="spruce">
      <path d="M-3 2v-15l-19 2 8-11-6 1 13-19-8 4 10-18-5 1L0-76l9 24-5-4 10 21-6-4 12 20-6-3 10 14-20-5V2z" fill="#26382f"/>
      <path d="M0-68l-7 16 6-5-10 19 9-5-15 22 11-4-11 12 17-6z" fill="#586e58"/>
      <path d="M-2-61l-4 8 6-3m-2 8-8 9 10-4m-5 9-9 10 12-4m10 1 8 4-6-10" fill="#95a480"/>
    </g>
    <g id="weeds" fill="#435440"><path d="M0 0l-6-7 6 4 2-10 2 10 5-5-2 8zm16-2-3-5 5 3 5-8-3 9 7-3-4 4zM-12 5h16v2h-16z"/></g>
    <g id="ash">
      <path d="M-38-9l13-8 15 2 8-8 37 13 4 12 10 10-18 1-21 12-10-6-13 4-25-9 8-11z" fill="#506150"/>
      <path d="M-23-9l17-8 7 6 9-4 25 10-9 4 10 9-12-2-10 7-35-2-7-9z" fill="url(#mesh)"/>
      <path d="M-19-17l-8-9m54 37 15 9m-64-3-15 14M4 18l7 6 4 11" stroke="#334236" stroke-width="2" fill="none"/>
    </g>
</defs>`;

function railYard(seed: number) {
    const car = `<g stroke="#28382f" stroke-width="2">
        <path d="M-7 4h39l3 13v122l-4 11H-7z" fill="#33423c"/>
        <rect x="-14" y="1" width="42" height="145" rx="6" fill="#888c74"/>
        <path d="M20 4v138h7V5z" fill="#813c32"/>
        <path d="M-14 10h34v127h-34z" fill="#69776a"/>
        <path d="M-7 11v125M9 11v125" stroke="#afb39a"/>
        ${repeat(10, (i) => `<path d="M-12 ${14 + 13 * i}h31m2 2h6v7h-6z"/>`)}
        <path d="M-8 32h22v23H-8zm0 61h22v23H-8z" fill="#98a592"/>
        <path d="M-5 37h15m-15 6h15m-15 6h15M-5 98h15m-15 6h15m-15 6h15"/>
    </g>`;
    return `<path d="M0 0h70v420H0Z" fill="#737f6e"/>
    ${repeat(27, (i) => `<path d="M4 ${i * 16}h44" stroke="#39453a" stroke-width="8"/>`)}
    <path d="M13 0v420M39 0v420" stroke="#222f27" stroke-width="6"/>
    <path d="M11 0v420M37 0v420" stroke="#adb59d" stroke-width="2"/>
    ${repeat(2, (i) => `<g transform="translate(19 ${(seed % 3) * 84 - 48 + i * 153})">${car}</g>`)}
    <path d="M54 0v420h16V0" fill="#abb099" stroke="#344136" stroke-width="3"/>
    <path d="M59 0v420" stroke="#595e4a" stroke-width="7" stroke-dasharray="11 10"/>
    <path d="M48 0q-11 152 0 247t-1 201" fill="none" stroke="#242d27" stroke-width="2"/>`;
}

function bank(seed: number) {
    return `<path d="M0 0h70v420H0z" fill="#687f7e"/>
        ${repeat(29, (i) => `<path d="M${((seed * 23 + i * 17) % 38) - 13} ${i * 15}h23l-7 4h15l-8 2H5" fill="${i % 3 ? '#9bac99' : '#475e5c'}" opacity=".67"/>`)}
        <path d="M55 0v420h15V0" fill="#c5c5a7" stroke="#273530" stroke-width="4"/>
        <path d="M43 0v420m-9 0V0" stroke="#33463e" stroke-width="5"/>
        ${repeat(
            6,
            (
                i,
            ) => `<g transform="translate(33 ${i * 78 - 26})"><path d="M0 0l21 39L0 78M0 4h22" fill="none" stroke="#38473b" stroke-width="5"/>
         <path d="M-11 0h39v15H-9z" stroke="#263830" stroke-width="3" fill="#884336"/></g>`,
        )}`;
}

function tenements(seed: number) {
    return `<path d="M0 0h70v420H0z" fill="#6c786b"/>
        ${repeat(3, (i) => {
            const w = 29 + ((seed * 23 + i * 11) % 26);
            const y = i * 164 - (seed % 4) * 19;
            return `<g transform="translate(${w} ${y})" stroke="#273932" stroke-width="2">
            <path d="M0 22l16 19v122H-70V22" fill="url(#mesh)" stroke="none"/>
            <path d="M-58 23H0v124h-58z" fill="#525f53"/>
            ${repeat(5, (j) => `<path d="M-55 ${37 + j * 23}h54m-40 4h10v10h-10zm17 0h17v10h-17z" fill="#202d27"/>`)}
            <path d="M-60 0H2v106h-62z" fill="#97a18d"/>
            <path d="M-59 6h55v94h-55z" fill="#737f6f"/>
            <path d="M-51 10v90m27-90v90m-32-51h52m-46 32h46" stroke="#4e6054"/>
            <path d="M-37 17h24v19h-24zm8 42h14v13h-14z" fill="#a8ad91"/>
            <path d="M-33 23h16m-16 6h16M-9 111v31m-47-12h56"/>
            <path d="M-48 91h36l5 6h-44z" fill="#813f36"/>
            <path d="M-8 67h18v93m-19-18h29" stroke-width="3" fill="none"/>
            </g>`;
        })}
        <path d="M61 0v420" stroke="#b2b7a1" stroke-width="3" stroke-dasharray="14 4"/>
        <path d="M26 0q39 162 17 229T26 420M34 0q38 162 19 222T34 420" stroke="#243328" stroke-width="1.8" fill="none"/>`;
}
function trees(seed: number) {
    return `<path d="M0 0h70v420H0z" fill="#75856b"/>
        ${repeat(19, (i) => `<use href="#spruce" transform="translate(${(i * 31 + seed * 17) % 61} ${i * 25}) scale(${0.75 + ((i + seed) % 4) * 0.13})"/>`)}`;
}

function roads(x: number, y: number, rail: boolean, bridge: boolean) {
    const street = bridge ? '#808f83' : '#859081';
    const axis = (avenue: boolean) => `<g>
        <path d="M-480 0h960" stroke="#6d796c" stroke-width="93"/>
        <path d="M-480 0h960" stroke="#c0c3a8" stroke-width="82" stroke-dasharray="25 2"/>
        <path d="M-480 0h960" stroke="#566356" stroke-width="66"/>
        <path d="M-480 0h960" stroke="${street}" stroke-width="62"/>
        <path d="M-480 -14h960m-960 25h960" stroke="#576759" stroke-width="4" opacity=".3"/>
        <path d="M-480 0h960" stroke="#d6d1ac" stroke-width="3" stroke-dasharray="24 14"/>
        <path d="M-480-26h960m-960 52h960" stroke="#d7d6b6" stroke-width="2" opacity=".67"/>
        ${
            avenue
                ? `<path d="M-64-24v48m0-48h24m-24 48h24" stroke="#e2dab5" stroke-width="3" fill="none"/>
        <path d="M-53-21v45" stroke="#dfd9b4" stroke-width="19" stroke-dasharray="4 4"/>`
                : ''
        }
        ${rail ? `<path d="M-480-26h960" stroke="#565a48" stroke-width="7" stroke-dasharray="7 10"/>` : ''}
    </g>`;
    return `<g transform="translate(${x} ${y})">
        ${axis(true)}<g transform="rotate(90)">${axis(false)}</g>
        <rect x="-31" y="-46" width="62" height="92" fill="${street}"/>
        <path d="M-43-31h86v62h-86z" fill="${street}"/>
        <path d="M-45-33h12v-12m0 90V33h-12m90 0H33v12m0-90v12h12" stroke="#596653" fill="none" stroke-width="3"/>
        <path d="M-81 9Q14 13 12-70m-90 93Q27 24 24-70" fill="none" stroke="#526252" stroke-width="4" opacity=".36"/>
    </g>`;
}

// The gardens, bridge decks and rail platforms have their own surface markings.
function pavement(s: WorldSector, x: number, y: number) {
    const track = s.landmark === 'station';
    const span = s.landmark === 'bridge' || s.landmark === 'border';
    if (s.landmark === 'park' || s.landmark === 'ferris') {
        const trail = `M${x - 80}-15q145 156 41 262t46 207M-10 ${y + 49}Q104 ${y - 72} 276 ${y}T690 ${y - 17}`;
        return `<g fill="none">
            <path d="${trail}" stroke="#6c7f60" stroke-width="71"/>
            <path d="${trail}" stroke="#bab596" stroke-width="65"/>
            <path d="${trail}" stroke="#747557" stroke-opacity=".52" stroke-dasharray="3 14" stroke-width="60"/>
            <path d="${trail}" stroke="#a7a383" stroke-width="50"/>
        </g>`;
    }
    if (span) {
        return `${repeat(11, (i) => `<path d="M${i * 60 + 4} 0v420m47 0V0" stroke="#526859" stroke-width="2" opacity=".4"/>`)}
        <path d="M0 105h660M0 344h660" stroke="#747e6b" stroke-width="12" stroke-dasharray="9 4"/>
        <path d="M330 0v420" stroke="#596960" stroke-width="203"/>
        <path d="M330 0v420" stroke="#839086" stroke-width="191"/>
        <path d="M330 0v420" stroke="#d6d5b3" stroke-width="4" stroke-dasharray="24 14"/>
        <path d="M242 0v420m176 0V0" stroke="#d6d5b3" stroke-width="3"/>
        <path d="M211 0v420m238 0V0" stroke="#52665d" stroke-width="16" stroke-dasharray="6 6"/>
        <path d="M244 0v420m173 0V0" stroke="#425047" stroke-width="4" stroke-dasharray="17 61"/>`;
    }
    const bays = repeat(
        2,
        (i) => `<g transform="translate(${i * 660} 0) scale(${i ? -1 : 1} 1)">
      <path d="M0 12h108v139H0M0 59h108M0 106h108M0 267h108v139H0m0-46h108M0 314h108" fill="none" stroke="#f2e7be" stroke-width="3" opacity=".6"/>
      <path d="M12 19v121m0 137v123" stroke="#515942" stroke-width="6" stroke-dasharray="18 5 3 9"/>
    </g>`,
    );
    return roads(x, y, track, s.landmark === 'pool') + (track || s.landmark === 'hospital' ? bays : '');
}

export function terrain(sector: WorldSector) {
    const seed = sector.y * WORLD_COLS + sector.x;
    const type = sector.landmark;
    const park = type === 'park' || type === 'ferris';
    const rail = type === 'station';
    const bridge = type === 'bridge' || type === 'border' || type === 'pool';
    const side = rail ? railYard : park ? trees : bridge ? bank : tenements;
    const x = rail || bridge ? 330 : 210 + (seed % 5) * 60;
    const y = rail || bridge ? 210 : 150 + (seed % 3) * 60;
    const ground = park ? '#a9b18e' : rail ? '#b3b59b' : bridge ? '#a1b1a6' : '#afb7a0';
    return `${plates}<g transform="translate(${left} ${top})" clip-path="url(#yard)">
        <g clip-path="url(#field)">
        <path d="M0 0h660v420H0z" fill="${ground}"/>
        ${repeat(15, (i) => {
            const px = (seed * 91 + i * 257) % 670;
            const py = (seed * 67 + i * 71) % 437;
            return `<g transform="translate(${px} ${py})">
          <path d="M-71-30l22 7 13-13 29 7 36-5 30 28-9 15-19 8-5 22-46-14-15 11-25-10 6-31z" fill="${i % 3 ? '#636e51' : '#ece8c4'}" opacity=".18"/>
          <path d="M-65-23l21 4 12-11 14 4-28 15zm84 32 23-8-4 10-27 5z" fill="url(#mesh)" opacity=".4"/></g>`;
        })}
        ${pavement(sector, x, y)}
        ${repeat(park ? 40 : 18, (i) => `<use href="#weeds" x="${(i * 193 + seed * 129) % 654}" y="${(i * 89 + seed * 31) % 420}" opacity=".6"/>`)}
        ${repeat(3 + sector.danger, (i) => `<use href="#ash" transform="translate(${(i * 263 + seed * 139) % 661} ${(i * 73 + seed * 31) % 419}) scale(${0.47 + (i % 3) * 0.24})" opacity=".38"/>`)}
        <path d="M0 0h660v420H0z" fill="url(#scree)" opacity=".49"/>
        <path d="M0 0h660v420H0z" fill="url(#survey)" stroke="#243229" stroke-width="4"/>
        </g>
        <g transform="translate(-70 0)">${side(seed)}</g>
        <g transform="translate(730 0) scale(-1 1)">${side(seed + 1)}</g>
        <path class="ambient" d="M-70 0h800v420H-70z"/>
        <g class="streetlights">
          ${repeat(4, (i) => {
              const px = i % 2 ? 663 : -3;
              const py = 50 + ((i * 87 + seed * 31) % 330);
              return `<ellipse cx="${px}" cy="${py}" rx="103" ry="84" fill="url(#lamp)"/>
                <rect x="${px - 5}" y="${py - 9}" width="10" height="18" fill="#ffda87" stroke="#202820" stroke-width="2"/>`;
          })}
        </g>
    </g>`;
}
