export interface ImageOperation {
    type: 'add' | 'delete' | 'reorder';
    url?: string;
    order: number;
}

export class ProductEditCommand {
    constructor(
        public readonly productId: string,
        public readonly userId: string,
        public readonly name?: string,
        public readonly description?: string,
        public readonly price?: number,
        public readonly stock?: number,
        public readonly imageOperations?: ImageOperation[],
    ) { }
}
