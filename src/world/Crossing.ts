import type { Item } from '../entities/Item';

export const rope = 'Corda';
export const food = 'Provisões';
export const ropeSites = ['c1', 'g2'];

export type Crossing = {
    label: string;
    equipment: string;
    prepared: boolean;
    minimum: number;
    successCost: number;
    failureCost: number;
    criticalCost: number;
};

// All costs are totals. The preview, dice roll and final deduction use the same option.
export function crossingOptions(bag: readonly Item[]): Crossing[] {
    const tied = bag.some((item) => item.name === rope);
    const fed = bag.some((item) => item.name === food);
    return [
        {
            label: 'Cruzar o gelo',
            equipment: rope,
            prepared: tied,
            minimum: tied ? 3 : 5,
            successCost: 0,
            failureCost: tied ? 8 : 60,
            criticalCost: tied ? 16 : 80,
        },
        {
            label: 'Esperar a ronda',
            equipment: food,
            prepared: fed,
            minimum: 3,
            successCost: fed ? 0 : 10,
            failureCost: fed ? 15 : 50,
            criticalCost: fed ? 27 : 80,
        },
    ];
}

export function crossingCost(route: Crossing, roll: number) {
    if (roll === 1) return route.criticalCost;
    return roll >= route.minimum ? route.successCost : route.failureCost;
}
