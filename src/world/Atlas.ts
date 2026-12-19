import type { WorldSector, LandmarkType } from './WorldMap';
import { repeat } from './Print';
import { ink } from './Segments';
import { riskColors } from './Tactics';

// Symbols are centred in their grid square, north at the top of the sheet.
export const signs: Record<LandmarkType, string> = {
    station: 'M-14 6v-17l5-4H9l5 4V6zM-10-10v7h20v-7zM-10 0v3h5V0zM5 0v3h5V0zM-10 8h6l-5 6h-7zm14 0h6l6 6H9z',
    blocks: 'M-17 12V-6h9v18zm12 0v-26H8v26zm16 0V-2h6v14zM-1-10v4h5v-4zm0 8v4h5v-4z',
    school: 'M-18-2 0-14 18-2h-4v14h-28V-2zm14 4v10h8V2z',
    hospital: 'M-5-14h10v9h9V5H5v9H-5V5h-9V-5h9z',
    pharmacy: 'M-5-14h10v9h9V5H5v9H-5V5h-9V-5h9zM-2-10v8h-8v4h8v8h4V2h8v-4H2v-8z',
    park: 'M-20 11l8-13h-4l8-12L0-2h-4l8 13ZM3 0l8-10 7 11h-3l7 10H7L3 4h4z',
    ferris: 'M-14-3a14 14 0 1 1 28 0 14 14 0 1 1-28 0M-10-3a10 10 0 1 0 20 0 10 10 0 1 0-20 0M-2-12h4v7h7v4H3l5 6-3 2-5-6-5 6-3-2 5-6h-6v-4h7zM-10 12h20v3h-20z',
    palace: 'M-19-4 0-14 19-4zm4 2h5V9h-5zm12 0h6V9h-6zm13 0h5V9h-5zm-28 13h36v3h-36z',
    pool: 'M-16-7l8-4 8 4 8-4 8 4v5l-8-4-8 4-8-4-8 4zm0 12 8-4 8 4 8-4 8 4v5l-8-4-8 4-8-4-8 4z',
    bridge: 'M-19 0h5v-11h5l9 8 9-8h5V0h5v5h-5v7H9V5H-9v7h-5V5h-5zM-9-6V0h6zm18 0L3 0h6z',
    border: 'M-12-16h4v32h-4zM-6-16l22 8-22 8z',
};

export const paperMap = `<defs>
    <pattern id="streets" width="79" height="52" patternUnits="userSpaceOnUse">
        <path d="M3 4h18v13H3zm22 0h21v13H25zm-22 17h13v26H3zm17 0h25v26H20zm31-17h24v28H51zm0 32h24v10H51z" fill="#6e8068" opacity=".28"/>
    </pattern>
    <clipPath id="districts"><path d="M0 0h711v312H0z"/></clipPath>
    </defs>
    <g clip-path="url(#districts)">
      <rect width="711" height="312" fill="#bec3a4"/>
      <rect width="711" height="312" fill="url(#streets)"/>
      <path d="M-5 170l43 11 48 51 61 16 13 81H0zM721 74l-62 19-66-30-32-63h160zM717 190l-77 47-95 14-25 69h204z" fill="#829376" opacity=".52"/>
      <path id="river" d="M-9 117C85 87 69 4 181 30S289-13 389 15s169 42 191 23 86-3 147-42" stroke="#788f85" stroke-width="30" fill="none"/>
      <use href="#river" opacity=".58" stroke-dasharray="17 8"/>
      <path d="M-15 300l163-59 100-9 132-33L703 85M97 340l164-213L111-6m275-6-5 135 82 202" stroke="#e2debb" fill="none" stroke-width="8"/>
      <path d="M-15 300l163-59 100-9 132-33L703 85M97 340l164-213L111-6m275-6-5 135 82 202" stroke="#545f50" fill="none" stroke-width="2" opacity=".62"/>
    </g>`;

export function mapSymbol(s: WorldSector, here: boolean, visited: boolean, active: boolean, explored: boolean) {
    const border = s.kind === 'border';
    const color = here ? '#dfdcb8' : border ? riskColors[2] : ink;
    const risk = repeat(
        s.danger + 1,
        (i) => `<path d="M${57 + i * 6} 44v-11h4v11z" fill="${here ? color : riskColors[s.danger]}"/>`,
    );
    return `<rect width="79" height="52" fill="${here ? ink : active ? '#e0dcb6' : visited ? '#8c9c80' : 'none'}" stroke="#465849" stroke-width="1.4"/>
        <path transform="translate(36 26)" d="${signs[s.landmark]}" fill-rule="evenodd" fill="${color}"/>
        ${explored ? `<path d="M58 37l4 5 10-12" stroke="${color}" stroke-width="4" fill="none"/>` : risk}
        ${here ? '<path d="M6 6h15L6 21z" fill="#e2dfad"/>' : ''}
        ${active ? `<rect x="2.5" y="2.5" width="74" height="47" fill="none" stroke="${here ? '#d88d51' : '#902e20'}" stroke-width="5"/>` : ''}`;
}
