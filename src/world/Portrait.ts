import type { Survivor } from './Survivors';
import type { EnemyKind } from './Tactics';
import { ink } from './Segments';

const paper = '#d4d4af';
const shade = '#7b8971';
const dust = '#4b5a4e';

function plate(subject: string, combat: boolean) {
    const geometry = combat ? 'x="31" y="103" width="330" height="376"' : 'x="34" y="99" width="185" height="211"';
    return `<svg ${geometry} viewBox="0 0 140 160" aria-hidden="true">
        <path fill="#9aa790" d="M0 0h140v160H0z"/>
        <path d="M0 0h140v160H0z" fill="url(#mesh)" opacity=".31"/>
        <circle cx="${combat ? 86 : 52}" cy="69" r="57" fill="${combat ? '#a34b33' : paper}"/>
        <path d="M0 60h14V39h4v50h4V78h13v44h66V59h13v14h10V50h3v25h13v85H0z" fill="${dust}"/>
        <path d="M2 70l15-6 42 11m41 0q23 2 42-16M8 49h16M116 54h16" stroke="${ink}" fill="none" stroke-width="1.5"/>
        ${subject}
        <path d="M2 2h136v156H2z" fill="none" stroke="${ink}" stroke-width="4"/>
        <path d="M6 26V6h17m94 0h17v20M6 134v20h17m94 0h17v-20" fill="none" stroke="${paper}" stroke-width="2"/>
    </svg>`;
}

export function portrait({ portrait: style, name }: Survivor) {
    const elderly = style === 'glasses';
    const hood = style === 'hood' || style === 'scarf';
    const wrap = style === 'scarf' ? '#8d4335' : '#465749';
    return plate(
        `<g fill="${ink}">
        <path d="M-6 164l17-37 24-14-7-35 7-39 18-19 31-2 20 19 9 43-8 30 26 18 17 38z"/>
        ${
            hood
                ? `<path d="M39 114L26 86l-1-32 17-32 26-12 26 6 17 31 5 30-9 37-27 18z" fill="${wrap}" stroke="${ink}" stroke-width="4"/>
          <path d="M29 72l4-26 16-22 23-8-20 13-9 23-3 33 8 19-14-13z" fill="#c1b395"/>
          <path d="M41 72l1-32 23-16 23 4 19 32-9 54-40 11z"/>`
                : ''
        }
        <path d="M45 49l15-15 23-1 16 19-3 35-14 23-9 6-15-7-11-16-6-25z" fill="${paper}"/>
        <path d="M48 52l15-11 15 5 16 15-2 10-15 3 11 2-2 11-11 17-15-1 13 12 11-5 15-24 2-33-16-19-25 1zM60 87l-12-8 3 11 10 11-6-10zm5-25 1 9-6 5-11-3-1-6z" fill="${shade}"/>
        <path d="M43 66l-4-24 18-15 29 2 15 19-5 20-9-21-22-7-10 11 2-8-10 8z"/>
        <path d="M47 65l12-6 8 1-1 4-9-1zm26-4 7-3 12 4 1 4-13-4-6 3zM50 69l10-3 6 3-6-1-1 4h-4l-1-3zm25-1 7-3 9 3-6 1-1 3h-4v-4z"/>
        <path d="M54 73l8 2-4 1zm26 1 9-2-7 4zM71 65l-1 14 5 2-4 2-7-2 3-2zM60 95l9-5 11 3 2 3-11-2zM67 98h10l-6 2z"/>
        <path d="M48 112l-26 15-9 26 11-16 12-4-11 22 19-10 11 9-9-19 9 3zM91 120l13 29 2-17 20 13-7-13z" fill="${dust}"/>
        ${
            elderly
                ? `<path d="M46 64l20 1-1 12-8 3-9-4zm28 1 19-2-1 12-10 4-8-4zm-8 3h8M55 53l5-2 22 2m-26 3 24-1M62 85l-6 8m22-8 6 5" fill="none" stroke="${ink}" stroke-width="2.2"/>
            <path d="M39 59l2-24 21-14 17 2-27 11z" fill="${shade}"/>`
                : ''
        }
        ${
            style === 'cap'
                ? `<path d="M35 51l8-24 23-11 30 9 13 24-37-5z" fill="${dust}" stroke="${ink}" stroke-width="4"/>
         <path d="M27 52l40-11 39 5-1 6-37-2-31 10z"/>
         ${name === 'Taras' ? '<path d="M48 82l11 10 5 10 17-2 13-14-5 22-12 11-17-6-11-13z"/>' : '<path fill="#9e4530" d="M43 34l17-11 12-2-8 5 4 12-14 1z"/><path d="M54 88l12-3h10l8 6-13-3-15 4z"/>'}`
                : ''
        }
        ${
            style === 'scarf'
                ? `<path d="M38 98l28 13 32-12 9 12-12 19-38 14-22-28z" fill="${wrap}" stroke="${ink}" stroke-width="3"/>
           <path d="M38 105l24 12 34-11-31 18-19-4 24 9 21-6-33 16z" fill="#472e27"/>`
                : `<path d="M30 103l18 7 22 29-27-14zm71 0-27 35 28-15z" fill="${shade}"/>`
        }
    </g>`,
        false,
    );
}

const respirator = `<path d="M34 82l-6-25 6-23 22-16 28-2 19 10 8 16 9 13-1 8-8 3-3 25-7 20-18 10-37-10z"/>
    <path fill="${shade}" d="M34 50l9-17 18-11h23l10 8-19-3-18 7-9 14 42-6 12 6-44 4-6 9-20 5z"/>
    <path fill="${paper}" d="M41 43l9-11 20-8-11 7-7 11zm37 11 26-2 6 3-47 4zM34 71l12-3v15l-11-5z"/>
    <path fill="${dust}" d="M58 66l45-6 4 16-11 14 3 13-17 6-16-12-9-3z"/>
    <path fill="${ink}" stroke="${paper}" stroke-width="2.6" d="M61 71l17-2 4 5-9 10-11-3zm30-3 13-2-1 10-9 3-6-6z"/>
    <path fill="${paper}" d="M63 74h9l-8 5zm30-3 6-2-4 5z"/>
    <path d="M68 94l17-14 16 12-1 12-18 10z"/>
    <circle cx="91" cy="99" r="10" stroke="${shade}" stroke-width="4"/>
    <path d="M86 95h10m-10 4h10m-10 4h10" stroke="${paper}" stroke-width="2"/>
    <path d="M49 88l14 11-8 14-19-14z" stroke="${shade}" stroke-width="3"/>`;

const mutant = `<path d="M16 117l9-25 24-16 5-34 8-13 23-10 14 4 14 21-2 18 5 11-9 6 1 12-8 20-10 6-21-10-6 19z"/>
    <path d="M38 92l19-18 1-28 10-15 18-7 11 6 13 14-12 2 6 6-15 8 2 15-10-5-16 18-5 19z" fill="${shade}"/>
    <path d="M61 46l13-15 17-4-7 10 11 5-18-2 5 13-17-4zm17 33 10-2-13 13-8-3zM96 60l8-5 3 5-6 5z" fill="${paper}"/>
    <path d="M62 47l17 14 10-3-3 13-14-3-4-15zM94 19l-3 14 8 4-1 8-6-5-8-7z"/>
    <path d="M75 62l8 2-4 2zM84 91l20-10-2 9-4-3-1 5-5-2-1 5zm2 8 12-5-5 9zM55 99l-28 22 9-13z" fill="${paper}"/>`;

export function adversary(kind: EnemyKind) {
    const bandit = `<path d="M34 105L24 77l14-43 26-17 27 5 17 20 5 22-7 25 4 22-37 16z"/>
       <path d="M29 74l16-33 23-17 24 5 9 9-23-3-13 5-18 25-2 26z" fill="${shade}"/>
       <path d="M60 66l15-7 22-3 10 7-8 9-21 5-17-5z" fill="${paper}"/>
       <path d="M56 58l25 8 4 6-20-6zm35 4 12-7 7 5-19 8z"/>
       <path d="M49 79l34-5 12-5 11 5-10 31-15 18-29-15z" fill="${kind === 'Rebelde' ? '#943625' : dust}"/>
       <path d="M50 79l42 6-29 3 31 15-32-9 15 16-21-8z"/>`;
    return plate(
        `<g fill="${ink}">
       <path d="M-9 168l14-42 27-17 4-19 71 3 2 17 25 18 11 38z"/>
       ${kind === 'Mutante' ? mutant : kind === 'Soldado' ? respirator : bandit}
       <path d="M11 143l8-16 21-13 10 6-16 3 13 11-27-2zM47 115l31 13 9 24-15-12-8 18-5-27zM91 127l16-14 11 9-13 1z" fill="${shade}"/>
       ${
           kind === 'Mutante'
               ? ''
               : `<g transform="translate(92 158) rotate(23)">
       <path d="M-10 10v-47h5v-21h3v-30H5v8h6v10H5v33h5v47z" stroke="${shade}" stroke-width="2"/>
       <path d="M-5-30v24m10-24v24" stroke="${shade}" stroke-width="3"/></g>`
       }
    </g>`,
        true,
    );
}
