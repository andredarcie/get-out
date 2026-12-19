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
                                      `<path opacity="${d !== ' ' && lcd[+d]?.includes('abcdefg'[i]) ? 1 : 0.12}" d="${p}"/>`,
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

const stride = [
    'M-8 5L1 8l-11 11-12-4-2-6 5-1 7 4zM2 6l8-2 5 14 6 2v4H10z',
    'M-6 6l8 1-5 15h-11v-4l6-2zM2 5l7-1 9 6-4 9-5-2 2-5-9 1z',
];

// Two etched walking poses share a knit cap, a trailing scarf and a field pack.
export function walker(step: number) {
    return `<path d="M-5-17q1-10 11-9 9 0 10 9h4v4H-6z
        M-2-11h17l3 4-4 1-2 4H2z
        M-5-7l-9-5-10 3 8 1-5 4 9-1 5 3z
        M-9-2l-4 10-9-3 3-9z
        M-5-5L6 0l3 4-19 4z
        ${stride[step % 2]}"/>
        <path d="${step % 2 ? 'M3 0l10 7 6-3' : 'M5 0l10 2 6-6'}" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/>
        <circle cx="10" cy="-9" r="1.7" fill="#dbdec1"/>`;
}

export function explorer(pose = 0) {
    if (pose !== 2)
        return `<g transform="translate(0 -56) scale(2.25)" color="${ink}" fill="${ink}">${walker(pose)}</g>`;
    // Seated with the pack on the ground and the head resting on bent knees.
    return `<g fill="${ink}">
        <path d="M-54-4v-35q0-8 9-8h11l-7 43zM-35-5l7-40q5-18 23-17l14 14-21 24 15 6 15-20 12 6 9 22 13 3v7H27L18-19 2 0h-30z"/>
        <g transform="translate(11 -61) rotate(29)">
            <path d="M-20-3q1-19 19-19T19-3h7v7h-48zM-14 8h29l-2 12-18 3z"/>
            <path d="M3 12h7" stroke="${glass}" stroke-width="3"/>
        </g>
        <path d="M-12-43L0-33l23-7" stroke="${ink}" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M-18-43L-3-30l22-5" stroke="${glass}" stroke-width="3" fill="none"/>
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
export const bagIcon = `<path fill-rule="evenodd" d="M-15 0v-23q0-6 9-6v-6H6v6q9 0 9 6V0zM-3-32v3h6v-3zM-21-4v-14h4v14zm38 0v-14h4v14zM-11-22h22v4h-22zM-10-13v9h20v-9zM-7-10H7v3H-7z"/>`;
