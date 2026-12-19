import { Status, StatusEffect } from '../entities/Status';

// Custo adicional ao entrar em um setor ainda não visitado.
export class StatusSeeds {
    public static items: Status[] = [
        new Status('Ansiedade', 4, StatusEffect.NEGATIVE),
        new Status('Culpa', 4, StatusEffect.NEGATIVE),
        new Status('Medo', 4, StatusEffect.NEGATIVE),
        new Status('Depressão', 5, StatusEffect.NEGATIVE),
        new Status('Isolamento', 5, StatusEffect.NEGATIVE),
        new Status('Paranoia', 5, StatusEffect.NEGATIVE),
        new Status('Alucinações', 6, StatusEffect.NEGATIVE),
        new Status('Pânico', 6, StatusEffect.NEGATIVE),
        new Status('Desespero', 7, StatusEffect.NEGATIVE),
        new Status('Trauma', 4, StatusEffect.NEGATIVE),
    ];

    public static getStatusByName(name: string): Status {
        const status = StatusSeeds.items.find(affliction => affliction.name === name);
        if (!status) throw new Error('Aflição desconhecida: '+name);
        return status;
    }
}
