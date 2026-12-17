import { WorldObjectKind } from './WorldMap';
import { repeat } from './Print';

export const ink = '#101512';
export const glass = '#adb7a6';
export function digits(value: string, x: number, y: number, scale = 1) {
    const lcd = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'abcdfg'];
    const pieces = [
        'M3 2l2-2h18l2 2-4 4H7z',
        'M26 3l2 2v17l-3 3-3-3V7z',
        'M25 27l3 3v17l-2 2-4-4V30z',
        'M3 50l4-4h14l4 4-2 2H5z',
        'M0 30l3-3 3 3v15l-4 4-2-2z',
        'M0 5l2-2 4 4v15l-3 3-3-3z',
        'M4 26l3-3h14l3 3-3 3H7z',
    ];
    let offset = 0;
    return (
        `<g transform="translate(${x} ${y}) scale(${scale}) skewX(-5)">` +
        [...value]
            .map((d) => {
                const colon = d === ':';
                const group = `<g transform="translate(${offset} 0)">${
                    colon
                        ? '<path d="M1 12h7v7H1zm0 21h7v7H1z"/>'
                        : pieces
                              .map(
                                  (p, i) =>
                                      `<path opacity="${d !== ' ' && lcd[+d]?.includes('abcdefg'[i]) ? 1 : 0.072}" d="${p}"/>`,
                              )
                              .join('')
                }</g>`;
                offset += colon ? 14 : 34;
                return group;
            })
            .join('') +
        '</g>'
    );
}

export function explorer(pose = 0) {
    // Separate silhouettes for each etched leg position. Origin at boot level.
    const legs = [
        'M-17-44L-27-25l-15 9-7-3-5 6 12 14h11l-2-9 18-8L2-31l13 8 9 20 3 3h24q3-9-13-10l-9-24-17-15z',
        'M-19-43l-6 19-22-5-2-6-7 2-1 20 7 3 4-6 28 8L1-31l10 9 1 18 3 4h24q4-9-13-10l1-19-15-19z',
        'M-17-43l9 20-13 14-7-1-4 6 5 4h21l3-8 13-14 6-20zm31 2 7 12-7 19 13 4 1 6H3l-3-8 6-18-15-13z',
    ];
    return `<g fill="${ink}" stroke="${ink}" stroke-linejoin="round" stroke-width="1.6">
    <path d="${legs[pose]}"/>
    <path d="M-18-47q-4-16 7-32l16-7 14 8-9 23 7 13-38 1z"/>
    <path d="M-18-75l-7-5q-13-2-15 9l-5 22 9 5 12-1z"/>
    <path d="M-11-83l8-16 12-13 16 2 8 10-1 14-4 10-19-1z"/>
    <path d="M-16-79l4-10 22 1 11 10-8 4z"/>
    <path d="${pose === 1 ? 'M12-76l17 15 9 1q8 0 7 8t-12 6L10-54z' : 'M11-71l11 10 13-12q9-6 13 2t-8 11Q18-31 8-53l-8-9z'}"/>
    <path d="M-8-72l-18 12-3 15q-2 8 6 8 8-1 6-12l5-7 16-7z"/>
    <g stroke="${glass}" stroke-width="3.1" fill="none">
      <path d="M-28-62l10-7m-8 8-4 11m12 6 3-10 9-5M-37-64l10 2m6-14 3 6m25 4 7 8 8 1M8-52l7 6m-26-38 20 9M0-87l5-6"/>
      <path d="M-16-31l6-6 9 2M-12-78l-2 7m4 17-3 8 13 1"/>
    </g>
    ${pose === 1 ? `<path fill="${ink}" stroke="${glass}" stroke-width="3" d="M-6-74l18 12 15-16q10-6 14 2t-7 12L19-46q-6 7-12 3L-13-60"/>` : ''}
    <path fill="${glass}" stroke="none" d="M9-99l21 3 1 5-13 1-6-4-4 3zM-6-88l5-12 9-9-5 11zM15-82l12 4-7 3z"/>
    <path stroke="none" d="M22-96l6 1-1 4-6-1zM27-90l9 5-4 7-7-4z"/>
    </g>`;
}
const props: Record<WorldObjectKind, string> = {
    cache: `<rect x="-39" y="-51" width="78" height="51" rx="9"/>
        <path d="M-13-51v-10h26v10" fill="none" stroke="${ink}" stroke-width="7"/>
        <path d="M-38-35h76M-24-50V-2M24-50V-2" stroke="${glass}" stroke-width="3"/>
        <path fill="${glass}" d="M-5-38h10v12H-5z"/>`,
    sign: `<path d="M-6 0v-42h-34v-35h80v35H6V0l10-5 8 5z"/>`,
    event: `<path fill-rule="evenodd" d="M0-86L43-9H-43z M0-71L-30-17H30z"/>
        <path d="M-5-54H5L3-34H-3z"/><circle cy="-26" r="4"/>`,
    car: `<path d="M-60-13v-24l19-4 14-21h48l17 20 20 6 4 23h-8a15 15 0 0 0-30 0h-46a15 15 0 0 0-30 0z"/>
        <path fill="${glass}" d="M-33-42l10-14h14v14zm30 0v-14h21l12 14z"/>
        <circle cx="-37" cy="-13" r="12"/><circle cx="39" cy="-13" r="12"/>`,
    tree: '<use href="#fir" transform="scale(.51)"/>',
    rubble: '<path d="M-57 0l19-24 27 4 9 20zm48-27 17-19 30 6 5 15-29 21zM8 0l37-20 13 20z"/>',
    piano: `<path d="M-48 0v-75h96V0H35v-22h-70V0z"/><path fill="${glass}" d="M-41-44h82v15h-82z"/>
        ${repeat(11, (i) => `<path d="M${-37 + 7 * i}-44h4v10h-4z"/>`)}`,
    gate: `<path d="M-53 0v-72h14V0zM39 0v-72h14V0zM-34-44v-19h68v19z"/>
        ${repeat(4, (i) => `<path fill="${glass}" d="M${-33 + i * 16}-46l7-15h7l-7 15z"/>`)}`,
};
export function prop(kind: WorldObjectKind, west = false) {
    if (kind !== 'sign') return props[kind];
    return (
        props.sign +
        `<path transform="rotate(${west ? -90 : 0} 0 -60)" fill="${glass}" d="M-5-46v-13h-13L0-73l18 14H5v13z"/>`
    );
}
export const bagIcon = `<path d="M-15 0v-22q1-6 9-7c0-7 12-7 12 0q9 1 9 7V0zM-21-4v-14h4v14zm38 0v-14h4v14z"/>
<path d="M-10-15H10M-10-10H10" stroke="${glass}" stroke-width="2"/>`;
export function die(face: number, x: number, y: number, k: number, inverted = false) {
    const lit = ['', '4', '26', '246', '0268', '02468', '023568'];
    return `<g transform="translate(${x} ${y}) scale(${k})">
    <rect x="-87" y="-81" width="174" height="178" rx="22" fill="${ink}"/>
    <rect x="-88" y="-88" width="176" height="176" rx="23" fill="${inverted ? ink : '#bdc6aa'}" stroke="${ink}" stroke-width="9"/>
    <rect x="-79" y="-79" width="158" height="158" rx="17" fill="none" stroke="${inverted ? '#939c85' : ink}" stroke-width="2"/>
    ${repeat(9, (i) => `<circle cx="${((i % 3) - 1) * 51}" cy="${(Math.floor(i / 3) - 1) * 51}" r="17" fill="${inverted ? '#dddcb7' : ink}" opacity="${lit[face].includes(String(i)) ? 1 : 0.071}"/>`)}
    </g>`;
}
