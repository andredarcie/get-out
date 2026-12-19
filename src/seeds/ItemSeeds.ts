import { food } from '../world/Crossing';
import { Item } from '../entities/Item';
import { StatusSeeds } from './AfflictionSeeds';

export const searchRewards = [
    { name: food, recovery: 10 },
    { name: 'Estojo de primeiros socorros', recovery: 20 },
    { name: 'Kit militar', recovery: 30 },
];

export class ItemSeeds {
    private static readonly _blueprints: Array<{ name: string; cures: string }> = [
        { name: 'Diazepam', cures: 'Ansiedade' },
        { name: 'Morfina', cures: 'Paranoia' },
        { name: 'Cafeína', cures: 'Desespero' },
        { name: 'Diário', cures: 'Culpa' },
        { name: 'Crucifixo', cures: 'Medo' },
        { name: 'Foto antiga', cures: 'Alucinações' },
        { name: 'Carta', cures: 'Isolamento' },
        { name: 'Antidepressivos', cures: 'Depressão' },
        { name: 'Curativos', cures: 'Trauma' },
        { name: 'Anfetamina', cures: 'Pânico' },
    ];

    public static getFixedItem(index: number): Item {
        const blueprint = this._blueprints[index % this._blueprints.length];
        return new Item(blueprint.name, StatusSeeds.getStatusByName(blueprint.cures));
    }
}
