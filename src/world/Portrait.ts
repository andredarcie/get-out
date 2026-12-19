import type { Survivor } from './Survivors';

import { ink } from './Segments';

const paper = '#daddb7';
const shade = '#a8b08d';
const dust = '#313c30';

function plate(subject: string) {
    const geometry = 'x="34" y="99" width="185" height="211"';
    return `<svg ${geometry} viewBox="0 0 140 160" aria-hidden="true">
        <path fill="#c8cda7" d="M0 0h140v160H0z"/>
        <path d="M0 0h140v160H0z" fill="url(#mesh)" opacity=".09"/>
        <circle cx="52" cy="69" r="57" fill="${paper}"/>
        <path d="M0 60h14V39h4v50h4V78h13v44h66V59h13v14h10V50h3v25h13v85H0z" fill="${dust}" opacity=".32"/>
        <path d="M2 70l15-6 42 11m41 0q23 2 42-16M8 49h16M116 54h16" stroke="${ink}" fill="none" stroke-width="1.5"/>
        <g class="portrait-segments">${subject}</g>
        <path d="M2 2h136v156H2z" fill="none" stroke="${ink}" stroke-width="4"/>
        <path d="M6 26V6h17m94 0h17v20M6 134v20h17m94 0h17v-20" fill="none" stroke="${paper}" stroke-width="2"/>
    </svg>`;
}

export function portrait({ portrait: style, name }: Survivor) {
    const taras = name === 'Taras';
    const elderly = style === 'glasses';
    const hood = style === 'hood' || style === 'scarf';
    const wrap = style === 'scarf' ? '#813e2a' : ink;
    return plate(
        `<g fill="${ink}">
        <path d="M-6 164l17-37 24-14-7-35 7-39 18-19 31-2 20 19 9 43-8 30 26 18 17 38z"/>
        ${
            hood
                ? `<path d="M39 114L26 86l-1-32 17-32 26-12 26 6 17 31 5 30-9 37-27 18z" fill="${wrap}" stroke="${ink}" stroke-width="4"/>
          <path d="M29 72l4-26 16-22 23-8-20 13-9 23-3 33 8 19-14-13z" fill="${paper}"/>
          <path d="M41 72l1-32 23-16 23 4 19 32-9 54-40 11z"/>`
                : ''
        }
        <g transform="${taras ? 'translate(-10 -3) scale(1.14 1.05)' : elderly ? 'translate(3 7) scale(.96 .93)' : style === 'hood' ? 'translate(6 -4) scale(.91 1.04)' : ''}">
        <path d="M45 49l15-15 23-1 16 19-3 35-14 23-9 6-15-7-11-16-6-25z" fill="${paper}"/>
        <path d="M48 52l15-11 15 5 16 15-2 10-15 3 11 2-2 11-11 17-15-1 13 12 11-5 15-24 2-33-16-19-25 1zM60 87l-12-8 3 11 10 11-6-10zm5-25 1 9-6 5-11-3-1-6z" fill="${shade}"/>
        <path d="M43 66l-4-24 18-15 29 2 15 19-5 20-9-21-22-7-10 11 2-8-10 8z"/>
        <path d="M47 65l12-6 8 1-1 4-9-1zm26-4 7-3 12 4 1 4-13-4-6 3zM51 68l9-2 5 2-5 1v5h-5v-5zm24 0 7-3 9 3-6 1v5h-5v-5z"/>
        <path d="M54 73l8 2-4 1zm26 1 9-2-7 4zM71 65l-1 14 5 2-4 2-7-2 3-2zM60 95l9-5 11 3 2 3-11-2zM67 98h10l-6 2z"/>
        </g>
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
         ${name === 'Taras' ? '<path fill-rule="evenodd" d="M41 73l12 17 16-5 14 5 17-17-3 31-23 25-26-17zM60 95l10-4 12 4-11 4z"/>' : '<path fill="#9e4530" d="M43 34l17-11 12-2-8 5 4 12-14 1z"/><path d="M54 88l12-3h10l8 6-13-3-15 4z"/>'}`
                : ''
        }
        ${
            style === 'scarf'
                ? `<path d="M38 98l28 13 32-12 9 12-12 19-38 14-22-28z" fill="${wrap}" stroke="${ink}" stroke-width="3"/>
           <path d="M38 105l24 12 34-11-31 18-19-4 24 9 21-6-33 16z" fill="${ink}"/>`
                : `<path d="M30 103l18 7 22 29-27-14zm71 0-27 35 28-15z" fill="${shade}"/>`
        }
    </g>`
    );
}
