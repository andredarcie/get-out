import type { Status } from './Status';

export class Item {
    amount = 1;

    constructor(
        readonly name: string,
        readonly status?: Status,
        readonly recovery = 0,
    ) {}

    showAmount(): string {
        return this.amount > 1 ? ' x ' + this.amount : '';
    }

    decreaseAmount() {
        this.amount--;
    }

    increaseAmount() {
        this.amount++;
    }
}
