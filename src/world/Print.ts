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
            `<rect x="${x + (i % cols) * w}" y="${y + Math.floor(i / cols) * h}" width="${w * 0.6}" height="${h * 0.64}" fill="${i % 5 === 1 ? '#747b71' : '#394441'}"/>`,
    );

function station() {
    return `<g stroke="#2c3836" stroke-width="3">
    <!-- A stranded electric train, half hidden by the platform. -->
    <path fill="#485452" d="M410 273v-41l21-28h321v68z"/>
    <path fill="#292f30" d="M444 209h302v25H430z"/>
    ${repeat(11, (i) => `<path fill="${i % 4 === 2 ? '#596462' : '#1e2928'}" d="M${462 + i * 25} 212h18v15h-18z"/>`)}
    <path fill="#863e35" stroke="none" d="M423 239h326v10H423z"/>
    <path fill="none" d="M529 271v-66m16 0v66m68 0v-66m16 0v66m-97-66l-33-16 44-10h32l-28 27M457 263h290"/>
    ${repeat(5, (i) => `<circle cx="${492 + i * 52}" cy="270" r="6" fill="#202726"/>`)}
    <path fill="#8e978a" d="M94 193h366v86H94z"/>
    <path fill="#313d39" d="M86 180h373v18H86zM104 219h352v49H104z"/>
    ${repeat(16, (i) => `<path stroke="none" fill="${i % 3 === 1 ? '#535f59' : '#182423'}" d="M${109 + i * 21} 224h15v37h-15z"/>`)}
    <path fill="#879187" d="M181 278V154h186v124z"/>
    <path fill="#606b62" d="M368 153l32 25v100h-32z"/>
    <path fill="#38423f" d="M174 151h201v9H174zM192 169h163v102H192z"/>
    <path stroke="#78827b" stroke-width="2" d="M195 184h161M196 194h161"/>
    ${repeat(7, (i) => `<path stroke="#a6ab99" stroke-width="6" d="M${198 + i * 25} 164v105"/>`)}
    <path stroke-width="5" d="M82 212h395M82 278h401m-365-63v60m43-60v60m257-60v60"/>
    <path fill="#2d3735" d="M160 206h227v19H160zM194 273v-43h162v43z"/>
    <path stroke="#69756b" d="M232 233v37m80 0v-37m-41 0v37"/>
    <path fill="#854435" d="M175 201h201v24H175z"/>
    <path fill="none" stroke="#272e2c" stroke-width="2" d="M219 150v-28h32m48 28v-23h59v23m-136-12h31m62 13v-14"/>
    <circle cx="274" cy="169" r="28" fill="#a9b0a0" stroke-width="6"/>
    <path d="M274 147v22l-14 9m19-23 7 5-3 8 9 12" fill="none"/>
    <path stroke="#111c1c" d="M114 189l9 15-5 6 17 11m212 13-21 31m-2-32 25 32m-139-32 18 27m-13-10 19-17"/>
    </g>
    <text x="275" y="220" text-anchor="middle" fill="#d6d5bc" font-family="Arial,sans-serif" font-size="19" letter-spacing="5">ВОКЗАЛ</text>`;
}

function town(s: WorldSector) {
    const medical = s.landmark === 'pharmacy' || s.landmark === 'hospital';
    const tall = s.landmark === 'blocks';
    const name = s.shortName;
    return `<g transform="translate(${s.x % 2 ? 80 : -15} 0)">
      ${repeat(tall ? 4 : 3, (i) => {
          const h = tall ? 121 + ((i * 53 + s.x * 37) % 58) : 65 + ((i + s.x) % 3) * 18;
          return `<g transform="translate(${132 + i * 133} ${278 - h})">
        <rect width="135" height="${h}" stroke="#394441" stroke-width="3" fill="${i % 2 ? '#8d9385' : '#8d9385'}"/>
        <path d="M-5 6v-9H75v-10h40v10h25v9z" fill="#535e57"/>
        ${panes(9, 16, 21, 24, 6, Math.floor((h - 16) / 24))}
        <path d="M12-11v-17m-12 4h26m-22 5h18" stroke="#394441" stroke-width="2"/></g>`;
      })}
      <path d="M206 273v-59h206v59" fill="#535e57"/>
      <path d="M215 274v-44h189v44" fill="#253931"/>
      ${repeat(6, (i) => `<path stroke="#a4ad9c" stroke-width="7" d="M${222 + 35 * i} 230v44"/>`)}
      <path d="M192 232v-29h234v29z" fill="#854435" stroke="#394441" stroke-width="3"/>
      <text x="310" y="225" fill="#d4d5bd" font-size="22" text-anchor="middle" letter-spacing="2">${name}</text>
      ${medical ? '<path fill="#854435" stroke="#a4ad9c" stroke-width="3" transform="translate(57 17)" d="M308 104h20v18h18v20h-18v18h-20v-18h-18v-20h18z"/>' : ''}
    </g>`;
}
// Unique foreground prints for the streets that share a skyline.
function street(s: WorldSector) {
    switch (s.id) {
        case 'f3':
            return `<g stroke="#394441" fill="none">
            <path stroke-width="8" d="M143 274l-8-81m151 78-4-95m152 94 10-73m178 77 6-95"/>
            ${repeat(3, (i) => `<path d="M115 ${196 + i * 22}l168-11 158 24 205-20" stroke-width="3"/>`)}
            ${repeat(16, (i) => `<path stroke-width="3" d="M${141 + i * 30} ${195 + Math.floor(i / 4) * 3}l11 17m-14-3 17-10"/>`)}
            <path d="M101 264l169-36 154 45 97-19 194-14v40H101" fill="#747b71" stroke-width="4"/>
            </g>`;
        case 'g1':
            return `<g fill="#747b71" stroke="#394441" stroke-width="5">
            <path d="M71 209l670-61v21L71 231zM192 223V275h42v-56zm356-32v84h42v-88z"/>
            <path d="M110 184l564-52m-557 70 559-51"/>
            ${repeat(14, (i) => `<path d="M${117 + 42 * i} ${202 - 3.9 * i}v-18"/>`)}
            <path fill="#854435" d="M342 177v-24l31-7 21-29 63-6 24 19 27 5 5 27z"/>
            <circle fill="#28362c" cx="379" cy="172" r="12"/><circle fill="#28362c" cx="479" cy="164" r="12"/>
            </g>`;
        case 'outpost':
            return `<g fill="#8d9385" stroke="#3d4a3b" stroke-width="5">
            <path d="M200 271v-108h121v108zm302 0v-78h85v78z"/>
            <path d="M239 159V96l110 7-37 17-73-1" fill="#854435"/>
            <path d="M179 167l77-39 84 39zM484 194l60-31 66 31z"/>
            ${panes(211, 181, 35, 46, 3, 1)}${panes(519, 207, 28, 36, 2, 1)}
            <path d="M294 258v-24l192-79 6 20z" fill="#a4ad9c"/>
            ${repeat(7, (i) => `<path d="M${314 + i * 26} ${226 - i * 11}l7 18" stroke="#854435" stroke-width="13"/>`)}
            </g>`;
        case 'e2':
            return `${town(s)}
            <path fill="#32463b" d="M443 274v-18h19v-50h12l7-41-23-16-1-10 32 10q-8-14 4-17t10 18l22-48 7 8-19 56 8 40h13v50h25v18z"/>
            <path fill="#854435" d="M468 214h60v31h-60z"/>`;
        case 'c1':
            return `<g stroke="#394441" stroke-width="4" fill="#8d9385">
            <path d="M163 271v-72Q370 79 619 195v76z"/><path fill="#535e57" d="M151 179q240-104 482 6l-5 23q-248-97-470-6z"/>
            ${panes(181, 211, 36, 70, 12, 1)}
            <path d="M208 267q15-10 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="#a4ad9c" stroke-width="6"/>
            </g>`;
        case 'c2':
            return `<g stroke="#394441" stroke-width="4" fill="#8d9385">
            <path d="M220 277V177l150-73 115 80h127v93z"/><path fill="#854435" d="M475 171v-49h35v58h109l18 22H477L368 128l-153 74-12-20 165-82z"/>
            <path d="M328 277v-74h59v74" fill="#344237"/>${panes(254, 206, 72, 70, 1, 1)}${panes(416, 217, 63, 55, 3, 1)}
            <text x="365" y="184" text-anchor="middle" stroke="none" font-size="35">17</text></g>`;
        case 'd3':
            return `${town(s)}<path fill="#854435" d="M448 274v-75h114v75z"/>
            <circle cx="532" cy="223" r="18" fill="#a4ad9c"/><path d="M455 270l29-51 28 42 10-20 33 29z" fill="#394441"/>`;
        case 'd2':
            return `${town(s)}
            ${repeat(
                4,
                (
                    i,
                ) => `<g transform="translate(${480 + i * 41} ${234 - (i % 2) * 12})"><rect width="37" height="38" fill="${i % 2 ? '#854435' : '#a4ad9c'}" stroke="#394441" stroke-width="3"/>
            <text x="18" y="29" text-anchor="middle">${'ABCD'[i]}</text></g>`,
            )}`;
        case 'b2':
            return `${town(s)}<g transform="translate(275 129)" stroke="#394441" stroke-width="5" fill="#a4ad9c">
            <path d="M0 0h91v56H0z"/><path fill="none" d="M0 0l45 33L91 0M0 56l31-32m60 32L60 24"/></g>`;
        case 'a2':
            return `${town(s)}<path fill="#39453a" d="M541 133l-24 44 19-2-18 29 34 7-4 46 66 23-13-128-30 10-13-40z"/>
            <path fill="#747b71" d="M400 277l61-30 22 6 25-28 53 19 25 32z"/>`;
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
            return `<g transform="translate(481 171)" stroke="#394441" stroke-width="3" fill="none">
        <circle r="95"/><circle r="82"/><circle r="24"/>
        ${repeat(
            16,
            (i) => `<g transform="rotate(${22.5 * i})"><path d="M0 0V-95l32 20" />
        <path transform="translate(0 -95) rotate(${-22.5 * i})" fill="#854435" d="M-10 8L0-4 10 8 7 19H-7z"/></g>`,
        )}
        <path d="M-57 113L0 0l57 113M0 2v98" stroke-width="9"/></g>`;
        case 'park':
            return `${repeat(8, (i) => fir(144 + i * 69, 276, 0.6 + (i % 3) * 0.19, '#535e57'))}
        <path fill="none" stroke="#333e34" stroke-width="7" d="M293 278l28-103 36 103m145 0-28-103-36 103M310 174H487"/>
        <path stroke="#333e34" stroke-width="3" d="M370 178l-8 68m58-68-8 68"/><path d="M351 242l68-2v10h-68z" fill="#854435"/>`;
        case 'border':
        case 'bridge':
            return `<path fill="#879b8d" d="M0 243h800v38H0z"/>
        <path fill="none" stroke="#36453e" stroke-width="9" d="M50 223h696M210 223v58m383-58v58M55 220L215 150H590l160 70M215 150v70l62-70 62 70 62-70 62 70 62-70 65 70v-70"/>
        ${s.kind === 'border' ? '<path d="M165 278v-98h68v98M557 278v-98h68v98" fill="#8d9385" stroke="#394441" stroke-width="4"/><path fill="#854435" d="M142 187l58-44 52 44zm393 0 58-44 52 44z"/><path d="M173 197h52v22h-52zm391 0h52v22h-52z"/>' : ''}`;
        case 'palace':
            return `<path d="M186 274V158H590v116" fill="#535e57"/>
        ${repeat(11, (i) => `<path d="M${203 + i * 36} 269V170" stroke="#a4ad9c" stroke-width="17"/>`)}
        <path d="M154 170L380 99l240 71H154zm13 97h436v13H167z" fill="#854435" stroke="#474f42" stroke-width="6"/>
        <circle cx="383" cy="140" r="12" fill="#a4ad9c"/>`;
        default:
            return town(s);
    }
}
// Layers of prefab housing, smoke and aerials are part of the fixed insert.
function skyline(s: WorldSector) {
    const seed = s.x * 7 + s.y * 13;
    const stack = s.x < 3 ? 553 : 189;
    const riverside = s.y === 0 || s.landmark === 'park';
    // The blocks recede towards the river. Leave the approaches to the bridge exposed.
    const distance = riverside ? 66 : s.y === 1 ? 30 : 0;
    return `<path fill="url(#haze)" d="M0 76h800v206H0z"/>
    <g fill="#394540" opacity=".34">
        <path d="M0 83h341l-47 12-65 3-12 11-68-2-27 11-122-9zM800 84H487l17 7 41-3 28 16 62-2 45 18 120 11z"/>
        <path transform="translate(0 ${distance * 0.55})" d="M${stack} 116l-18-5-34-3-25-10-28 4-38-12-43-2 93-5 46 11 18-3 25 13 9 6z"/>
    </g>
    <g transform="translate(${stack} ${113 + distance * 0.55})" fill="#43504c">
        <path d="M-7 0H7l4 122h-22zM17 109l6-63h12l6 63z"/>
        <path d="M-8 0H8v9H-8zm0 20H8v9H-8zm0 20H8v9H-8z" fill="#873d32"/>
        <path d="M-63 87l6-62 9 62m-21-26h29m-26-15h23m-16-20 2-18" stroke="#414c46" fill="none" stroke-width="3"/>
    </g>
    ${repeat(9, (i) => {
        const y = 128 + distance + ((i * 37 + seed * 5) % (71 - Math.floor(distance / 3)));
        const x = 84 * i + 3;
        return `<g opacity="${i % 2 ? 0.8 : 0.55}">
        <path fill="#68766e" d="M${x} 276V${y}h91V276z"/>
        <path fill="url(#flats)" d="M${x + 3} 276V${y + 5}h85V276z"/>
        <path fill="#37433e" d="M${x + 72} ${y}l21 8V274H${x + 72}zM${x + 13} ${y}v-9h21v9z"/>
        <path stroke="#35403d" stroke-width="2" d="M${x + 43} ${y}v-21m-13 8h25m-21-4h16"/>
        </g>`;
    })}
    ${
        riverside
            ? `<g fill="#515f59">
      ${repeat(34, (i) => fir(i * 25, 278, 0.25 + ((i * 43) % 27) / 100, '#485650'))}
      <path d="M0 243H800V280H0Z" fill="#82918a"/>
      <path d="M0 255h266l-90 3H0zm320 9h357l-78 4H433z" fill="#c0c5b5"/>
      <path d="M70 244L94 107l23 137M82 184l32 47M106 184l-30 47m-10-88h56m-47-14h37m-51 44h65M105 129q67 53 185 41" stroke="#35413f" fill="none" stroke-width="4"/>
    </g>`
            : ''
    }
    <path opacity=".43" fill="#a2ad9e" d="M0 192l340-32 177 53 283-29v82H0z"/>`;
}

export function print(s: WorldSector) {
    return `<defs>
      <path id="fir" d="M-4 0v-19l-34 9 8-11-11 3 24-31-15 5 18-24-12 4 17-26-8 4 9-21-5 3L0-146l15 44-8-5L21-80l-10 4 17 19-15-4 24 31-13-4 19 22-16-5 6 7-28-9V0z"/>
      <clipPath id="window"><path d="M0 0h800v503H0z"/></clipPath>
      <linearGradient id="haze" x2="0" y2="1">
        <stop stop-color="#495653"/><stop offset=".55" stop-color="#a8ad9d"/><stop offset="1" stop-color="#727f73"/>
      </linearGradient>
      <linearGradient id="soot" x2="0" y2="1">
        <stop stop-color="#1b2526" stop-opacity=".05"/><stop offset=".68" stop-color="#222d2e" stop-opacity=".22"/>
        <stop offset=".84" stop-color="#172022" stop-opacity=".48"/><stop offset="1" stop-color="#dae0cc" stop-opacity=".24"/>
      </linearGradient>
      <path id="birch" d="M0 0l4-82-20-37-6-34 12 35 16 21-2-63-19-27-3-20 8 21 16 16 4-40 3 45 12-11 2-26 3 28-17 22-2 35 23-20 4-22 1 25-28 27-3 38 19-21 6-25-2 28-21 31L9 0Z"/>
      <pattern id="flats" width="17" height="16" patternUnits="userSpaceOnUse">
        <path fill="#384643" d="M3 3h8v9H3z"/><path fill="#a0a695" d="M0 14h17v1H0z"/>
      </pattern>
    </defs>
    <g clip-path="url(#window)">
    ${skyline(s)}
    ${landmark(s)}
    <path d="M0 90h800v187H0z" fill="url(#soot)"/>
    <g fill="none" stroke="#394441" stroke-width="3">
    <path d="M-15 95Q68 175 131 152M-17 108Q70 188 131 165M492 196Q553 205 667 136Q726 147 819 83M492 205Q553 214 667 145Q728 159 817 94"/>
    <path stroke-width="6" d="M135 276l-4-139m-24 15h48m-44 11h40M669 277l-3-163m-24 21h50m-46 12h41M492 238v-57m-17 15h34"/>
    <path d="M648 139v-12m37 12v-12M115 153v-10m32 10v-10"/>
    <path stroke-width="2" d="M146 156q12 30 11 40l-6 12 5 17-2 9m517-94q-31 43-17 77l-2 18"/>
    </g>
    <path fill="#36413e" d="M0 265l60 6 174 2 12 4h116l46-5 106 2 80-5 206 7v10H0z"/>
    <path fill="#bdc2ae" opacity=".6" d="M0 295l300-9 264 4 236-2-15 13-165-6-146 7-134-6z"/>
    ${repeat(
        2,
        (i) => `<g transform="translate(${i ? 800 : 0} 0) scale(${i ? -1 : 1} 1)">
        <use href="#birch" transform="translate(60 282) scale(.85 .75)" fill="#414c45"/>
        <use href="#birch" transform="translate(21 306) scale(1.34 1.08)" fill="#25332f"/>
        <path fill="none" stroke="#25332f" stroke-width="2.6" d="M19 224l48-35 19-23-3-20m-14 43 42-14M35 155l20-18 9-22M50 191l-8-23m16 54 20-9 21-28M18 128l-7-12-4-28"/>
        <path fill="#37433f" d="M0 261l19 3 32 12 33-5 42 9-58 7 9 14-43-5-34 21z"/>
        <path fill="#4f5a53" d="M0 442l24 9 16-2 33 30 21-2 18 11 32 2 28 13H0z"/>
        <path fill="#283633" d="M0 462l23 10 40-6 30 27 21-8 53 18H0z"/>
        <path stroke="#252f2d" fill="none" stroke-width="5" d="M21 486l10-84m-29 1 21 11 6-8-3-14"/>
        <path stroke="#28332f" fill="none" stroke-width="2.7" d="M0 416l34 11 62 59 70 16M0 440l36 6 80 54m-71-51 13-13m-15 0 13 14m14 18 12-10m-10-3 8 15m31 32 3-19"/>
    </g>`,
    )}
    <path opacity=".35" fill="#445048" d="M0 303l45-11 46 2-52 8 63-5-66 21zm800 9-33-13-97 4 56 6-36 3 110 22zM405 491l48 1 3-7 114-9-49 5-12 14-60 3z"/>
    <path fill="none" stroke="#556256" opacity=".52" stroke-width="2" d="M91 503l64-35 22 2 121-82 30-2 60-86M167 472l70-1 31 16 25-3M723 501l-119-61-35 3-26-29-122-118m141 135 20-23 74-6 22-18M12 346h303l24-6h55l6 6h380M45 415h175l24-8h21l8 6h138l23-3h63m172-52 12-16 15 6 40-33"/>
    ${repeat(54, (i) => `<path transform="translate(${(i * 113) % 794} ${301 + ((i * i * 7 + i * 41) % 200)})" d="M-6 1l6-3 15 3h-21" fill="${i % 2 ? '#57665d' : '#d1d5c5'}" opacity=".41"/>`)}
    </g>`;
}
