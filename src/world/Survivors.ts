import type { Cell } from './Tactics';
import type { Choice } from './Reflections';

export type Survivor = Cell & {
    name: string;
    portrait: 'scarf' | 'cap' | 'hood' | 'glasses';
    greeting: string;
    replies: Choice[];
};

export const survivors: Partial<Record<string, Survivor>> = {
    camp: {
        col: 7, row: 4, name: 'Iryna', portrait: 'scarf',
        greeting: 'Há três dias venho esperar o trem. Hoje vim só para ver se alguém mais viria. E você?',
        replies: [
            { label: 'Também queria ver alguém.', text: 'Então valeu a pena sair de casa. Quando chegar lá, Dmytro, dê bom dia a alguém por mim.', delta: 14, homecoming: 'Cruzei. Por Iryna, digo bom dia a alguém.' },
            { label: 'Vim me despedir da estação.', text: 'Eu ensaiei essa despedida tantas vezes. Agora que você disse, ouvi o último trem partir.', delta: -6 },
        ],
    },
    b2: {
        col: 1, row: 4, name: 'Maksym', portrait: 'cap',
        greeting: 'Minha filha escreveu do outro lado. Diz que já chama uma rua de “minha rua”. Será que esqueceu a nossa?',
        replies: [
            { label: 'Talvez a nossa já não exista.', text: 'Ontem escrevi o endereço antigo num envelope. Não consegui lembrar o número da casa.', delta: -9 },
            { label: 'Dá para ter duas ruas.', text: 'Então vou pedir que ela me desenhe a nova. Quero saber por onde ela volta para casa.', delta: 12, homecoming: 'Desenho minha rua nova para Maksym.' },
        ],
    },
    c2: {
        col: 7, row: 4, name: 'Larysa', portrait: 'glasses',
        greeting: 'Toda manhã abro as janelas dos quartos vazios. Quem vou ser quando não houver mais esta casa?',
        replies: [
            { label: 'Quem ensinou os filhos a partir.', text: 'Meu filho aprendeu a andar aqui. Acho que posso aprender a ir embora também.', delta: 13, homecoming: 'Como Larysa, abro as janelas de manhã.' },
            { label: 'Também só me reconheço aqui.', text: 'Passei anos querendo silêncio. Agora deixo a porta bater para ouvir alguma coisa.', delta: -7 },
        ],
    },
    f1: {
        col: 2, row: 4, name: 'Pavlo', portrait: 'hood',
        greeting: 'Daqui eu vejo as luzes da margem norte. E se eu atravessar e continuar sentindo este vazio?',
        replies: [
            { label: 'Tenho medo de levar a cidade comigo.', text: 'Fecho os olhos e percorro todas as ruas. Até no escuro sei onde faltam as casas.', delta: -10 },
            { label: 'Talvez a gente possa começar devagar.', text: 'Devagar eu consigo. Amanhã quero descobrir de que janela vem aquela música.', delta: 15, homecoming: 'Achei a janela de onde vem a música.' },
        ],
    },
    g1: {
        col: 7, row: 4, name: 'Taras', portrait: 'cap',
        greeting: 'Prometi ao meu irmão que voltaria. Se eu gostar de morar lá, o que faço com a promessa?',
        replies: [
            { label: 'Conte a ele o que encontrar.', text: 'Vou começar uma carta hoje. Faz tempo que não escrevo nada no futuro.', delta: 11, homecoming: 'Escrevo a Taras. Aqui já tenho vizinhos.' },
            { label: 'Talvez a gente devesse ficar.', text: 'Já pensei nisso. Mas quantos anos da nossa vida cabem numa sala de espera?', delta: -8 },
        ],
    },
};
