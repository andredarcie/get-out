export type Direction = 'n' | 's' | 'e' | 'w';

export type LandmarkType =
    | 'station'
    | 'hospital'
    | 'blocks'
    | 'school'
    | 'pool'
    | 'pharmacy'
    | 'park'
    | 'ferris'
    | 'bridge'
    | 'palace'
    | 'border';

export type WorldObjectKind = 'event' | 'cache' | 'rubble' | 'car' | 'tree' | 'sign' | 'piano' | 'gate';

export interface WorldObject {
    id: string;
    col: number;
    row: number;
    kind: WorldObjectKind;
    label: string;
    solid: boolean;
}

export interface WorldSector {
    id: string;
    x: number;
    y: number;
    name: string;
    shortName: string;
    subtitle: string;
    act: string;
    landmark: LandmarkType;
    eventTitle: string | null;
    kind: 'camp' | 'event' | 'refuge' | 'border' | 'outpost';
    danger: 0 | 1 | 2;
    exits: Record<Direction, boolean>;
    objects: WorldObject[];
}

export const WORLD_COLS = 9;
export const WORLD_ROWS = 6;

export const STAGE_COLS = 11;
export const STAGE_ROWS = 7;

const originalSectors: WorldSector[] = [
    // ── ROW 0 (NORTE — MARGEM & FRONTEIRA) ────────────────────────────────
    {
        id: 'f3',
        x: 0,
        y: 0,
        name: 'Valeta Sul',
        shortName: 'VALETA',
        subtitle: 'Lama fria. Uma mochila.',
        act: 'Ato III',
        landmark: 'park',
        eventTitle: 'Mochila.',
        kind: 'event',
        danger: 2,
        exits: { n: false, s: true, e: true, w: false },
        objects: [
            { id: 'f3-ev', col: 1, row: 1, kind: 'event', label: 'Mochila.', solid: true },
            { id: 'f3-tree', col: 3, row: 0, kind: 'tree', label: 'Árvore morta.', solid: true },
            { id: 'f3-cache', col: 0, row: 0, kind: 'cache', label: 'Caixa na vala', solid: true },
        ],
    },
    {
        id: 'g1',
        x: 1,
        y: 0,
        name: 'Viaduto Leste',
        shortName: 'VIADUTO',
        subtitle: 'Um carro calado na neve.',
        act: 'Ato III',
        landmark: 'bridge',
        eventTitle: 'Carro.',
        kind: 'event',
        danger: 2,
        exits: { n: false, s: true, e: true, w: true },
        objects: [
            { id: 'g1-ev', col: 2, row: 1, kind: 'car', label: 'Carro.', solid: true },
            { id: 'g1-rub', col: 4, row: 2, kind: 'rubble', label: 'Concreto caído.', solid: true },
        ],
    },
    {
        id: 'border',
        x: 2,
        y: 0,
        name: 'Fronteira Norte',
        shortName: 'FRONTEIRA',
        subtitle: 'O rio congelado. O outro lado.',
        act: 'Fronteira',
        landmark: 'border',
        eventTitle: 'Fronteira.',
        kind: 'border',
        danger: 2,
        exits: { n: false, s: true, e: true, w: true },
        objects: [
            { id: 'border-gate', col: 2, row: 0, kind: 'gate', label: 'Cruzar Fronteira', solid: true },
            { id: 'border-r1', col: 0, row: 0, kind: 'rubble', label: 'Arame farpado.', solid: true },
            { id: 'border-r2', col: 4, row: 0, kind: 'rubble', label: 'Arame farpado.', solid: true },
        ],
    },
    {
        id: 'g2',
        x: 3,
        y: 0,
        name: 'Palácio Energetik',
        shortName: 'PALÁCIO',
        subtitle: 'Paredes grossas. Um piano.',
        act: 'Ato III',
        landmark: 'palace',
        eventTitle: 'Palácio.',
        kind: 'refuge',
        danger: 0,
        exits: { n: false, s: true, e: true, w: true },
        objects: [
            { id: 'g2-piano', col: 2, row: 0, kind: 'piano', label: 'Palácio.', solid: true },
            { id: 'g2-rub', col: 0, row: 2, kind: 'rubble', label: 'Coluna caída.', solid: true },
        ],
    },
    {
        id: 'outpost',
        x: 4,
        y: 0,
        name: 'Posto da Margem',
        shortName: 'MARGEM',
        subtitle: 'Vento norte. Suprimentos.',
        act: 'Ato III',
        landmark: 'bridge',
        eventTitle: null,
        kind: 'outpost',
        danger: 1,
        exits: { n: false, s: true, e: false, w: true },
        objects: [
            { id: 'outpost-cache', col: 3, row: 1, kind: 'cache', label: 'Mala abandonada', solid: true },
            { id: 'outpost-sign', col: 1, row: 0, kind: 'sign', label: 'Placa: Fronteira ←', solid: true },
        ],
    },

    // ── ROW 1 (CENTRO-NORTE — ATO III) ────────────────────────────────────
    {
        id: 'e1',
        x: 0,
        y: 1,
        name: 'Parque do Rio',
        shortName: 'PARQUE',
        subtitle: 'Passos na geada.',
        act: 'Ato II',
        landmark: 'park',
        eventTitle: 'Sasha.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: true, w: false },
        objects: [
            { id: 'e1-ev', col: 2, row: 1, kind: 'event', label: 'Sasha.', solid: true },
            { id: 'e1-t1', col: 0, row: 0, kind: 'tree', label: 'Pinheiro seco.', solid: true },
            { id: 'e1-t2', col: 4, row: 2, kind: 'tree', label: 'Galhos pretos.', solid: true },
        ],
    },
    {
        id: 'f1',
        x: 1,
        y: 1,
        name: 'Passarela Férrea',
        shortName: 'PASSARELA',
        subtitle: 'Ferro gelado sobre o vazio.',
        act: 'Ato III',
        landmark: 'bridge',
        eventTitle: 'Passarela.',
        kind: 'event',
        danger: 2,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'f1-ev', col: 2, row: 1, kind: 'event', label: 'Passarela.', solid: true },
            { id: 'f1-rub', col: 0, row: 2, kind: 'rubble', label: 'Trilho torto.', solid: true },
        ],
    },
    {
        id: 'e2',
        x: 2,
        y: 1,
        name: 'Praça da Cultura',
        shortName: 'PRAÇA',
        subtitle: 'Sombras compridas.',
        act: 'Ato II',
        landmark: 'palace',
        eventTitle: 'Sombras.',
        kind: 'event',
        danger: 2,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'e2-ev', col: 2, row: 1, kind: 'event', label: 'Sombras.', solid: true },
            { id: 'e2-sign', col: 3, row: 0, kind: 'sign', label: 'Norte: Fronteira ▲', solid: true },
        ],
    },
    {
        id: 'f2',
        x: 3,
        y: 1,
        name: 'Roda-Gigante',
        shortName: 'RODA',
        subtitle: 'Ferro rangendo no vento.',
        act: 'Ato III',
        landmark: 'ferris',
        eventTitle: 'Roda.',
        kind: 'event',
        danger: 2,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'f2-ev', col: 2, row: 1, kind: 'event', label: 'Roda.', solid: true },
            { id: 'f2-car', col: 0, row: 2, kind: 'car', label: 'Carrinho parado.', solid: true },
        ],
    },
    {
        id: 'd3',
        x: 4,
        y: 1,
        name: 'Jardim Lastivka',
        shortName: 'JARDIM',
        subtitle: 'Tinta descascada na parede.',
        act: 'Ato II',
        landmark: 'school',
        eventTitle: 'Mural.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: false, w: true },
        objects: [
            { id: 'd3-ev', col: 3, row: 1, kind: 'event', label: 'Mural.', solid: true },
            { id: 'd3-tree', col: 1, row: 2, kind: 'tree', label: 'Árvore caída.', solid: true },
        ],
    },

    // ── ROW 2 (CENTRO-SUL — ATO II) ───────────────────────────────────────
    {
        id: 'd1',
        x: 0,
        y: 2,
        name: 'Farmácia Velha',
        shortName: 'FARMÁCIA',
        subtitle: 'Prateleiras quebradas.',
        act: 'Ato II',
        landmark: 'pharmacy',
        eventTitle: 'Farmácia.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: true, w: false },
        objects: [
            { id: 'd1-ev', col: 1, row: 1, kind: 'event', label: 'Farmácia.', solid: true },
            { id: 'd1-cache', col: 3, row: 0, kind: 'cache', label: 'Armário de remédios', solid: true },
        ],
    },
    {
        id: 'c1',
        x: 1,
        y: 2,
        name: 'Piscina Lazúrna',
        shortName: 'PISCINA',
        subtitle: 'Azulejo seco. Eco vazio.',
        act: 'Ato II',
        landmark: 'pool',
        eventTitle: 'Silêncio.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'c1-ev', col: 2, row: 1, kind: 'event', label: 'Silêncio.', solid: true },
            { id: 'c1-rub', col: 4, row: 0, kind: 'rubble', label: 'Vidro quebrado.', solid: true },
        ],
    },
    {
        id: 'b2',
        x: 2,
        y: 2,
        name: 'Correios',
        shortName: 'CORREIOS',
        subtitle: 'Cartas no chão. Um espelho.',
        act: 'Ato I',
        landmark: 'blocks',
        eventTitle: 'Espelho.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'b2-ev', col: 2, row: 1, kind: 'event', label: 'Espelho.', solid: true },
            { id: 'b2-cache', col: 0, row: 0, kind: 'cache', label: 'Saco postal', solid: true },
        ],
    },
    {
        id: 'c2',
        x: 3,
        y: 2,
        name: 'Casa 17',
        shortName: 'CASA 17',
        subtitle: 'Porta entreaberta.',
        act: 'Ato II',
        landmark: 'blocks',
        eventTitle: 'Casa.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: true, w: true },
        objects: [
            { id: 'c2-ev', col: 2, row: 1, kind: 'event', label: 'Casa.', solid: true },
            { id: 'c2-car', col: 4, row: 2, kind: 'car', label: 'Lada abandonado.', solid: true },
        ],
    },
    {
        id: 'd2',
        x: 4,
        y: 2,
        name: 'Creche Solnyshko',
        shortName: 'CRECHE',
        subtitle: 'Brinquedos no pó.',
        act: 'Ato II',
        landmark: 'school',
        eventTitle: 'Choro.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: true, e: false, w: true },
        objects: [
            { id: 'd2-ev', col: 3, row: 1, kind: 'event', label: 'Choro.', solid: true },
            { id: 'd2-rub', col: 1, row: 0, kind: 'rubble', label: 'Berço virado.', solid: true },
        ],
    },

    // ── ROW 3 (SUL — ATO I: PARTIDA) ──────────────────────────────────────
    {
        id: 'a1',
        x: 0,
        y: 3,
        name: 'Hospital 2',
        shortName: 'HOSPITAL',
        subtitle: 'O hospital observa.',
        act: 'Ato I',
        landmark: 'hospital',
        eventTitle: 'Olhos.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: false, e: true, w: false },
        objects: [
            { id: 'a1-ev', col: 1, row: 1, kind: 'event', label: 'Olhos.', solid: true },
            { id: 'a1-rub', col: 3, row: 2, kind: 'rubble', label: 'Maca caída.', solid: true },
        ],
    },
    {
        id: 'b1',
        x: 1,
        y: 3,
        name: 'Maternidade',
        shortName: 'MATERN.',
        subtitle: 'Corredores frios.',
        act: 'Ato I',
        landmark: 'hospital',
        eventTitle: 'Sussurros.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: false, e: true, w: true },
        objects: [
            { id: 'b1-ev', col: 2, row: 1, kind: 'event', label: 'Sussurros.', solid: true },
            { id: 'b1-tree', col: 0, row: 2, kind: 'tree', label: 'Arbusto seco.', solid: true },
        ],
    },
    {
        id: 'camp',
        x: 2,
        y: 3,
        name: 'Estação',
        shortName: 'ESTAÇÃO',
        subtitle: 'Trilhos mortos. Ponto de partida.',
        act: 'Ato I',
        landmark: 'station',
        eventTitle: null,
        kind: 'camp',
        danger: 0,
        exits: { n: true, s: false, e: true, w: true },
        objects: [
            { id: 'camp-sign', col: 3, row: 0, kind: 'sign', label: 'Norte: Fronteira ▲', solid: true },
            { id: 'camp-cache', col: 1, row: 0, kind: 'cache', label: 'Mala de viagem', solid: true },
        ],
    },
    {
        id: 'a2',
        x: 3,
        y: 3,
        name: 'Bloco Kurchatov',
        shortName: 'KURCHATOV',
        subtitle: 'Concreto e silêncio.',
        act: 'Ato I',
        landmark: 'blocks',
        eventTitle: 'Escombros.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: false, e: true, w: true },
        objects: [
            { id: 'a2-ev', col: 2, row: 1, kind: 'event', label: 'Escombros.', solid: true },
            { id: 'a2-rub', col: 4, row: 2, kind: 'rubble', label: 'Escombros.', solid: true },
        ],
    },
    {
        id: 'b3',
        x: 4,
        y: 3,
        name: 'Escola 4',
        shortName: 'ESCOLA 4',
        subtitle: 'Lousas em branco.',
        act: 'Ato I',
        landmark: 'school',
        eventTitle: 'Gritos.',
        kind: 'event',
        danger: 1,
        exits: { n: true, s: false, e: false, w: true },
        objects: [
            { id: 'b3-ev', col: 3, row: 1, kind: 'event', label: 'Gritos.', solid: true },
            { id: 'b3-rub', col: 1, row: 2, kind: 'rubble', label: 'Carteiras caídas.', solid: true },
        ],
    },
];

type District = [name: string, landmark: LandmarkType, danger: 0 | 1 | 2, detail: string];

// Each row follows the coordinates printed on the map. Gaps are filled by the original neighborhoods.
const expansion: Partial<Record<number, District>>[] = [
    {
        0: ['Eclusa', 'bridge', 1, 'A água bate abaixo das comportas.'],
        1: ['Cais Norte', 'bridge', 1, 'Um rebocador preso no gelo.'],
        2: ['Torre de Vigia', 'blocks', 2, 'Uma janela vigia a margem.'],
        3: ['Alfândega', 'blocks', 2, 'Carimbos e passaportes molhados.'],
        5: ['Barreira Leste', 'bridge', 2, 'O arame some na neblina.'],
        6: ['Pátio Aduaneiro', 'station', 2, 'Caminhões vazios aguardam a revista.'],
        7: ['Estação de Rádio', 'blocks', 1, 'A antena ainda se move com o vento.'],
        8: ['Bosque da Margem', 'park', 0, 'O rio ficou para trás das árvores.'],
    },
    {
        0: ['Estaleiro', 'bridge', 2, 'Cascos virados e chapas soltas.'],
        1: ['Porto Fluvial', 'bridge', 1, 'Cordas apodrecem nos postes.'],
        2: ['Galeria de Bombas', 'blocks', 1, 'A água pinga por entre os tubos.'],
        3: ['Travessa do Rio', 'blocks', 0, 'A rua desce até a água.'],
        4: ['Avenida da Margem', 'blocks', 0, 'A via larga leva à fronteira.'],
        5: ['Arquivo Municipal', 'palace', 1, 'As gavetas foram reviradas.'],
        6: ['Reservatório', 'pool', 1, 'Um cilindro de concreto sobre o bairro.'],
        7: ['Subestação', 'blocks', 2, 'Os transformadores ficaram em silêncio.'],
        8: ['Chácara do Leste', 'school', 0, 'Um poço no meio do pomar.'],
    },
    {
        0: ['Pedreira', 'park', 2, 'Pedras soltas descem o barranco.'],
        1: ['Serraria', 'blocks', 1, 'A lâmina parou no meio da tora.'],
        4: ['Posto Rodoviário', 'station', 0, 'A placa aponta para a margem.'],
        7: ['Oficina de Ônibus', 'station', 1, 'Uma fila de ônibus sem rodas.'],
        8: ['Antena Sul', 'blocks', 1, 'Cabos atravessam o terreno.'],
    },
    {
        0: ['Lagoa de Cinzas', 'pool', 2, 'O vento espalha pó preto.'],
        1: ['Termelétrica', 'blocks', 2, 'As chaminés cobrem o horizonte.'],
        7: ['Mercado do Leste', 'pharmacy', 1, 'Só restam engradados quebrados.'],
        8: ['Pomar Comunitário', 'park', 0, 'Alguém deixou um balde sob a neve.'],
    },
    {
        0: ['Garagem Oeste', 'blocks', 1, 'Portões abertos. Nenhum motor.'],
        1: ['Depósito de Carvão', 'station', 2, 'O chão escureceu até os muros.'],
        7: ['Lavanderia Pública', 'pool', 0, 'Lençóis gelados no varal.'],
        8: ['Conjunto Aurora', 'blocks', 1, 'Um corredor de varandas sem luz.'],
    },
    {
        0: ['Casa de Máquinas', 'blocks', 1, 'Uma correia bate com o vento.'],
        1: ['Pátio de Cargas', 'station', 1, 'Vagões sem destino.'],
        7: ['Horta Abandonada', 'park', 0, 'A terra dura rachou ao redor das mudas.'],
        8: ['Escola Técnica', 'school', 1, 'O relógio do pátio ainda marca as oito.'],
    },
];

function exitsAt(x: number, y: number): WorldSector['exits'] {
    return { n: y > 0, s: y < WORLD_ROWS - 1, w: x > 0, e: x < WORLD_COLS - 1 };
}

const relocated = originalSectors.map((sector) => {
    const x = sector.x + 2;
    const y = sector.kind === 'border' ? 0 : sector.y + 2;
    return { ...sector, x, y, exits: exitsAt(x, y) };
});

export const WORLD_SECTORS: WorldSector[] = expansion.flatMap((row, y) =>
    Array.from({ length: WORLD_COLS }, (_, x): WorldSector => {
        const previous = relocated.find((s) => s.x === x && s.y === y);
        if (previous) return previous;
        const [name, landmark, danger, subtitle] = row[x]!;
        const id = 'district-' + x + '-' + y;
        return {
            id,
            x,
            y,
            name,
            shortName: name,
            subtitle,
            landmark,
            danger,
            eventTitle: null,
            act: y < 2 ? 'Ato III' : 'Ato II',
            kind: 'event',
            objects: [],
            exits: exitsAt(x, y),
        };
    }),
);

export const sectorCode = ({ x, y }: Pick<WorldSector, 'x' | 'y'>) => String.fromCharCode(65 + x) + (y + 1);
export const BORDER_CODE = sectorCode(WORLD_SECTORS.find((s) => s.kind === 'border')!);

export function getSectorById(id: string): WorldSector | undefined {
    return WORLD_SECTORS.find((s) => s.id === id);
}

export function getSectorAt(x: number, y: number): WorldSector | undefined {
    return WORLD_SECTORS.find((s) => s.x === x && s.y === y);
}

export function getNeighborSector(sector: WorldSector, dir: Direction): WorldSector | undefined {
    if (!sector.exits[dir]) return undefined;
    const dx = dir === 'e' ? 1 : dir === 'w' ? -1 : 0;
    const dy = dir === 's' ? 1 : dir === 'n' ? -1 : 0;
    return getSectorAt(sector.x + dx, sector.y + dy);
}
