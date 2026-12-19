import type { Cell } from './Tactics';

type Reply = { label: string; text: string; outcome?: 'gift' | 'rob' | 'fight' };
export type Survivor = Cell & {
    name: string;
    portrait: 'scarf' | 'cap' | 'hood' | 'glasses';
    greeting: string;
    replies: Reply[];
    gift?: string;
};

export const survivors: Partial<Record<string, Survivor>> = {
    camp: {
        col: 7,
        row: 4,
        name: 'Iryna',
        portrait: 'scarf',
        greeting: 'Esperei o trem a noite inteira. Quando o sol saiu, os trilhos já estavam vazios.',
        gift: 'Provisões',
        replies: [
            {
                label: 'Ouvir Iryna',
                text: 'Meu irmão não voltou. Leve estas provisões. Vai precisar delas se esperar a ronda na fronteira.',
                outcome: 'gift',
            },
            {
                label: 'Perguntar por abrigo',
                text: 'O Palácio em F3 ainda tem paredes de pé. Lá e na piscina em D5 tem corda pra cruzar o gelo.',
            },
        ],
    },
    b2: {
        col: 1,
        row: 4,
        name: 'Maksym',
        portrait: 'cap',
        greeting: 'Eu entregava cartas nesta rua. Agora bato nas portas e torço para ninguém responder.',
        gift: 'Cantil',
        replies: [
            {
                label: 'Perguntar pela família',
                text: 'Minha filha partiu ontem. Se chegar à outra margem, procure por ela. Leve água.',
                outcome: 'gift',
            },
            {
                label: 'Pedir uma rota',
                text: 'Siga para o norte. Na cancela, espere a ronda passar antes de cruzar.',
            },
        ],
    },
    c2: {
        col: 7,
        row: 4,
        name: 'Larysa',
        portrait: 'glasses',
        greeting: 'Deixei a porta aberta para quem precisasse se abrigar. Faz dias que ninguém entra.',
        gift: 'Cobertor',
        replies: [
            {
                label: 'Conversar sobre a casa',
                text: 'As janelas quebraram na primeira noite. O que sobrou eu coloquei aqui para viagem.',
                outcome: 'gift',
            },
            {
                label: 'Perguntar sobre comida',
                text: 'Acabou ontem. Vi gente carregando latas perto do posto da margem.',
            },
        ],
    },
    f1: {
        col: 2,
        row: 4,
        name: 'Pavlo',
        portrait: 'hood',
        greeting: 'A passarela está caindo. Eu posso mostrar outro caminho. O que você tem na bolsa?',
        replies: [
            {
                label: 'Pedir que mostre o caminho',
                text: 'Ele olha para os seus suprimentos e avança para arrancá-los da bolsa.',
                outcome: 'rob',
            },
            {
                label: 'Perguntar do que precisa',
                text: 'Comida. Pra minha mãe. Tem dois dias que a gente só bebe água.',
            },
        ],
    },
    g1: {
        col: 7,
        row: 4,
        name: 'Taras',
        portrait: 'cap',
        greeting: 'Saí do abrigo quando o teto cedeu. Agora durmo no carro e acordo com qualquer passo.',
        replies: [
            {
                label: 'Perguntar se pode passar',
                text: 'Ele endireita o corpo e bloqueia a passagem. Pede que você entregue um suprimento.',
                outcome: 'rob',
            },
            {
                label: 'Perguntar o que há no carro',
                text: 'Ele aperta a chave na mão. “Já falei para ficar longe.” E parte para cima de você.',
                outcome: 'fight',
            },
        ],
    },
};
