import { WorldSector } from './WorldMap';

// The colored panorama is the printed backing behind the switchable black electrodes.
export function repeat(n: number, fn: (i: number) => string) {
    return Array.from({ length: n }, (_, i) => fn(i)).join('');
}
const fir = (x: number, y: number, scale: number, color: string) =>
    `<use href="#fir" transform="translate(${x} ${y}) scale(${scale})" fill="${color}"/>`;
const panes = (x: number, y: number, w: number, h: number, cols: number, rows: number) =>
    repeat(
        cols * rows,
        (i) =>
            `<rect x="${x + (i % cols) * w}" y="${y + Math.floor(i / cols) * h}" width="${w * 0.6}" height="${h * 0.64}" fill="${i % 5 === 1 ? '#888665' : '#374942'}"/>`,
    );

function station() {
    return `<g stroke="#38453c" stroke-width="3" fill="#ddc58f" stroke-linejoin="round">
    <path d="M160 278v-59h301v59z"/>
    <path fill="#a65131" d="M139 221l26-35h279l32 35z"/>
    <path stroke="#d79c6d" stroke-width="2" d="M171 191h266m-277 10h286m-294 10h302"/>
    <path d="M195 186v-24h15v24zm191 0v-25h16v25z"/>
    <path d="M179 186v-8h45v8zm198 0v-8h35v8z" fill="#485349"/>
    ${repeat(8, (i) => `<path fill="#46564c" d="M${171 + i * 36} 274v-29a10 10 0 0 1 20 0v29z"/>`)}
    <path d="M140 229h335m-340 46h337m-308-44v46m284-46v46"/>
    <path d="M257 277v-72l42-35 43 35v72z"/>
    <path d="M273 192v-54h52v54" fill="#e1cb9a"/>
    <path d="M266 140l33-35 33 35zm-21 69l54-47 56 47-9 2-47-36-46 36z" fill="#ac5733"/>
    <path d="M299 111V88l25 6-25 6" fill="#b03b20"/>
    <circle cx="299" cy="153" r="15" fill="#e1debb"/><path d="M299 141v12l8 4"/>
    <path d="M275 278v-38h49v38" fill="#32423d"/>
    <rect x="254" y="209" width="91" height="24" fill="#394a41"/>
    <text x="300" y="227" stroke="none" fill="#e6d6a2" text-anchor="middle" font-size="18" letter-spacing="1">ESTAÇÃO</text>
    <path d="M298 241v33" stroke="#b0aa87"/>
    </g>
    <g transform="translate(456 233)" fill="#45564a" stroke="#303d35" stroke-width="3">
    <path d="M0 34V6Q0-4 13-4H300V34Z" fill="#c0b687"/>
    <path d="M0 21h300v9H0" fill="#b55431" stroke="none"/>
    ${panes(4, 3, 21, 22, 13, 1)}
    <path d="M124 0v34M135 0v34M-13 34h313M-6 46h300"/>
    ${repeat(7, (i) => `<circle cx="${12 + i * 42}" cy="39" r="6"/>`)}
    </g>`;
}

function town(s: WorldSector) {
    const medical = s.landmark === 'pharmacy' || s.landmark === 'hospital';
    const tall = s.landmark === 'blocks';
    const name = s.shortName;
    return `<g transform="translate(${s.x % 2 ? 80 : -15} 0)">
      ${repeat(tall ? 4 : 3, (i) => {
          const h = tall ? 121 + ((i * 53 + s.x * 37) % 58) : 65 + ((i + s.x) % 3) * 18;
          return `<g transform="translate(${132 + i * 133} ${278 - h})">
        <rect width="135" height="${h}" stroke="#425249" stroke-width="3" fill="${i % 2 ? '#ccaa7a' : '#adb18e'}"/>
        <path d="M-5 6v-9H75v-10h40v10h25v9z" fill="#47564a"/>
        ${panes(9, 16, 21, 24, 6, Math.floor((h - 16) / 24))}
        <path d="M12-11v-17m-12 4h26m-22 5h18" stroke="#3a4941" stroke-width="2"/></g>`;
      })}
      <path d="M206 273v-59h206v59" fill="#47584b"/>
      <path d="M215 274v-44h189v44" fill="#253931"/>
      ${repeat(6, (i) => `<path stroke="#ac9c74" stroke-width="7" d="M${222 + 35 * i} 230v44"/>`)}
      <path d="M192 232v-29h234v29z" fill="#c47343" stroke="#344139" stroke-width="3"/>
      <text x="310" y="225" fill="#263934" font-size="22" text-anchor="middle" letter-spacing="2">${name}</text>
      ${medical ? '<path fill="#ac3b26" stroke="#dbc9a3" stroke-width="3" transform="translate(57 17)" d="M308 104h20v18h18v20h-18v18h-20v-18h-18v-20h18z"/>' : ''}
    </g>`;
}
// Unique foreground prints for the streets that share a skyline.
function street(s: WorldSector) {
    switch (s.id) {
        case 'f3':
            return `<g stroke="#394639" fill="none">
            <path stroke-width="8" d="M143 274l-8-81m151 78-4-95m152 94 10-73m178 77 6-95"/>
            ${repeat(3, (i) => `<path d="M115 ${196 + i * 22}l168-11 158 24 205-20" stroke-width="3"/>`)}
            ${repeat(16, (i) => `<path stroke-width="3" d="M${141 + i * 30} ${195 + Math.floor(i / 4) * 3}l11 17m-14-3 17-10"/>`)}
            <path d="M101 264l169-36 154 45 97-19 194-14v40H101" fill="#877353" stroke-width="4"/>
            </g>`;
        case 'g1':
            return `<g fill="#737665" stroke="#37453b" stroke-width="5">
            <path d="M71 209l670-61v21L71 231zM192 223V275h42v-56zm356-32v84h42v-88z"/>
            <path d="M110 184l564-52m-557 70 559-51"/>
            ${repeat(14, (i) => `<path d="M${117 + 42 * i} ${202 - 3.9 * i}v-18"/>`)}
            <path fill="#a95433" d="M342 177v-24l31-7 21-29 63-6 24 19 27 5 5 27z"/>
            <circle fill="#28362c" cx="379" cy="172" r="12"/><circle fill="#28362c" cx="479" cy="164" r="12"/>
            </g>`;
        case 'outpost':
            return `<g fill="#a49a75" stroke="#3d4a3b" stroke-width="5">
            <path d="M200 271v-108h121v108zm302 0v-78h85v78z"/>
            <path d="M239 159V96l110 7-37 17-73-1" fill="#a95433"/>
            <path d="M179 167l77-39 84 39zM484 194l60-31 66 31z"/>
            ${panes(211, 181, 35, 46, 3, 1)}${panes(519, 207, 28, 36, 2, 1)}
            <path d="M294 258v-24l192-79 6 20z" fill="#dcc69b"/>
            ${repeat(7, (i) => `<path d="M${314 + i * 26} ${226 - i * 11}l7 18" stroke="#ad4c32" stroke-width="13"/>`)}
            </g>`;
        case 'e2':
            return `${town(s)}
            <path fill="#32463b" d="M443 274v-18h19v-50h12l7-41-23-16-1-10 32 10q-8-14 4-17t10 18l22-48 7 8-19 56 8 40h13v50h25v18z"/>
            <path fill="#ad704b" d="M468 214h60v31h-60z"/>`;
        case 'c1':
            return `<g stroke="#3a503f" stroke-width="4" fill="#a6b39b">
            <path d="M163 271v-72Q370 79 619 195v76z"/><path fill="#487168" d="M151 179q240-104 482 6l-5 23q-248-97-470-6z"/>
            ${panes(181, 211, 36, 70, 12, 1)}
            <path d="M208 267q15-10 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="#e2ddb2" stroke-width="6"/>
            </g>`;
        case 'c2':
            return `<g stroke="#39483e" stroke-width="4" fill="#c8aa7b">
            <path d="M220 277V177l150-73 115 80h127v93z"/><path fill="#a65131" d="M475 171v-49h35v58h109l18 22H477L368 128l-153 74-12-20 165-82z"/>
            <path d="M328 277v-74h59v74" fill="#344237"/>${panes(254, 206, 72, 70, 1, 1)}${panes(416, 217, 63, 55, 3, 1)}
            <text x="365" y="184" text-anchor="middle" stroke="none" font-size="35">17</text></g>`;
        case 'd3':
            return `${town(s)}<path fill="#b85e35" d="M448 274v-75h114v75z"/>
            <circle cx="532" cy="223" r="18" fill="#dbc791"/><path d="M455 270l29-51 28 42 10-20 33 29z" fill="#405748"/>`;
        case 'd2':
            return `${town(s)}
            ${repeat(
                4,
                (
                    i,
                ) => `<g transform="translate(${480 + i * 41} ${234 - (i % 2) * 12})"><rect width="37" height="38" fill="${i % 2 ? '#b45736' : '#cec491'}" stroke="#425249" stroke-width="3"/>
            <text x="18" y="29" text-anchor="middle">${'ABCD'[i]}</text></g>`,
            )}`;
        case 'b2':
            return `${town(s)}<g transform="translate(275 129)" stroke="#414737" stroke-width="5" fill="#dcce95">
            <path d="M0 0h91v56H0z"/><path fill="none" d="M0 0l45 33L91 0M0 56l31-32m60 32L60 24"/></g>`;
        case 'a2':
            return `${town(s)}<path fill="#39453a" d="M541 133l-24 44 19-2-18 29 34 7-4 46 66 23-13-128-30 10-13-40z"/>
            <path fill="#737362" d="M400 277l61-30 22 6 25-28 53 19 25 32z"/>`;
        default:
            return '';
    }
}

function landmark(s: WorldSector) {
    const foreground = street(s);
    if (foreground) return foreground;
    switch (s.landmark) {
        case 'station':
            return station();
        case 'ferris':
            return `<g transform="translate(481 171)" stroke="#414c41" stroke-width="3" fill="none">
        <circle r="95"/><circle r="82"/><circle r="24"/>
        ${repeat(
            16,
            (i) => `<g transform="rotate(${22.5 * i})"><path d="M0 0V-95l32 20" />
        <path transform="translate(0 -95) rotate(${-22.5 * i})" fill="#b25a36" d="M-10 8L0-4 10 8 7 19H-7z"/></g>`,
        )}
        <path d="M-57 113L0 0l57 113M0 2v98" stroke-width="9"/></g>`;
        case 'park':
            return `${repeat(8, (i) => fir(144 + i * 69, 276, 0.6 + (i % 3) * 0.19, '#576651'))}
        <path fill="none" stroke="#333e34" stroke-width="7" d="M293 278l28-103 36 103m145 0-28-103-36 103M310 174H487"/>
        <path stroke="#333e34" stroke-width="3" d="M370 178l-8 68m58-68-8 68"/><path d="M351 242l68-2v10h-68z" fill="#98472b"/>`;
        case 'border':
        case 'bridge':
            return `<path fill="#879b8d" d="M0 243h800v38H0z"/>
        <path fill="none" stroke="#36453e" stroke-width="9" d="M50 223h696M210 223v58m383-58v58M55 220L215 150H590l160 70M215 150v70l62-70 62 70 62-70 62 70 62-70 65 70v-70"/>
        ${s.kind === 'border' ? '<path d="M165 278v-98h68v98M557 278v-98h68v98" fill="#a7a487" stroke="#394538" stroke-width="4"/><path fill="#93472e" d="M142 187l58-44 52 44zm393 0 58-44 52 44z"/><path d="M173 197h52v22h-52zm391 0h52v22h-52z"/>' : ''}`;
        case 'palace':
            return `<path d="M186 274V158H590v116" fill="#515949"/>
        ${repeat(11, (i) => `<path d="M${203 + i * 36} 269V170" stroke="#cab889" stroke-width="17"/>`)}
        <path d="M154 170L380 99l240 71H154zm13 97h436v13H167z" fill="#af633e" stroke="#474f42" stroke-width="6"/>
        <circle cx="383" cy="140" r="12" fill="#d1bc90"/>`;
        default:
            return town(s);
    }
}
export function print(s: WorldSector) {
    return `<defs>
      <path id="fir" d="M-4 0v-19l-34 9 8-11-11 3 24-31-15 5 18-24-12 4 17-26-8 4 9-21-5 3L0-146l15 44-8-5L21-80l-10 4 17 19-15-4 24 31-13-4 19 22-16-5 6 7-28-9V0z"/>
      <clipPath id="window"><path d="M0 0h800v503H0z"/></clipPath>
      <clipPath id="sun"><circle cx="178" cy="157" r="58"/></clipPath>
    </defs>
    <g clip-path="url(#window)">
    <g fill="#c96237" opacity=".9" clip-path="url(#sun)"><path d="M98 86h146v48H98zm0 51h146v12H98zm0 16h146v10H98zm0 14h146v9H98zm0 12h146v7H98z"/></g>
    <g fill="#e9e0bb">
    <path d="M-2 133h32q12-18 30-10 26-46 52-8 20-3 28 12h55l-14 6zM377 113h38q14-20 31-14 25-35 53 3 29-4 35 6h49l-8 5z"/>
    <path d="M26 154h128l-26 5H37zm564-43h175v5H620zM312 133h91l-15 4h-65z"/>
    </g>
    <path fill="#8c9b88" d="M0 198l81-48 42 13 24-4 44 26 69-33 34 10 60-38 54 22 25 23 85-29 47 20 55 7 88-42 92 47v100H0z"/>
    <path fill="#748777" d="M0 256l150-44 51-34 56 18 77-13 68-47 12 4 25-25 83 65 89-61 34 31 19-9 88 61 48-8v92H0z"/>
    <path fill="#ebe3c4" d="M326 187l76-51 12 4 25-25 83 65-54-28 11 21-30-26-12 6-2-19-44 50 14-29zM546 163l65-44 34 31 19-9 60 45-58-27-15 8-38-31 7 20-18-6-24 17 11-17z"/>
    <path d="M80 236l90-24 50 8 130-28 69 13 86-31 50 20 54-16 125 45v54H80" fill="#637665"/>
    ${repeat(39, (i) => fir(27 + 20 * i, 276, 0.35 + ((37 * i) % 59) / 100, '#536755'))}
    ${landmark(s)}
    <g fill="none" stroke="#354239" stroke-width="3">
    <path d="M-15 95Q68 175 131 152M-17 108Q70 188 131 165M492 196Q553 205 667 136Q726 147 819 83M492 205Q553 214 667 145Q728 159 817 94"/>
    <path stroke-width="6" d="M135 276l-4-139m-24 15h48m-44 11h40M669 277l-3-163m-24 21h50m-46 12h41M492 238v-57m-17 15h34"/>
    <path d="M648 139v-12m37 12v-12M115 153v-10m32 10v-10"/>
    </g>
    <path fill="#55634c" d="M0 265l60 6 174 2 12 4h116l46-5 106 2 80-5 206 7v10H0z"/>
    <path fill="#e6d9ad" d="M0 295l300-9 264 4 236-2-15 13-165-6-146 7-134-6z"/>
    ${[0, 1]
        .map(
            (i) => `<g transform="translate(${i ? 800 : 0} 0) scale(${i ? -1 : 1} 1)">
    ${fir(96, 279, 0.84, '#354b3c') + fir(14, 308, 1.57, '#253e32') + fir(54, 305, 1.14, '#2e493a')}
    <path fill="#59654b" d="M0 282l90 4 28 12-26-3 8 7-51-1 20 6-69 12zM0 439l26 14 11 11-1-19 14 17 16-4 3 12 16-8-2 17 31-8-8 13 35-4 28 14 45 9H0z"/>
    <path fill="#354638" d="M0 461l30 20 16-9 25 16 34-2 28 18H0z"/>
    <path fill="#93906c" d="M0 434l25-15 17 6 16 23-28-8-16 4zm60 20 7-14 28-4 18 15-21 5z"/>
    <path fill="#4b5642" d="M0 448l20-11 12-15 11 4 15 22-26-7-18 4zm80 8 16-19 17 14z"/>
    </g>`,
        )
        .join('')}
    ${repeat(79, (i) => `<path transform="translate(${(i * 113) % 794} ${301 + ((i * i * 7 + i * 41) % 200)})" d="M-6 1l6-3 15 3h-21" fill="${i % 2 ? '#878c65' : '#e2dcba'}" opacity=".52"/>`)}
    ${repeat(15, (i) => `<path transform="translate(${35 + i * 54} ${310 + ((i * 37) % 188)})" fill="#636d4b" d="M-9-8l7 4v-8l4 10 8-7-6 9h-8z"/>`)}
    </g>`;
}
