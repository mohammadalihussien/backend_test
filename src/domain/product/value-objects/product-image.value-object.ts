export class ProductImage {
    private readonly url: string;
    private readonly order: number;

    constructor(url: string, order: number) {
        this.validate(url, order);
        this.url = url;
        this.order = order;
    }

    private validate(url: string, order: number): void {
        if (!url || url.trim().length === 0) {
            throw new Error('Image URL is required');
        }

        if (order < 0) {
            throw new Error('Image order must be non-negative');
        }
    }

    getUrl(): string {
        return this.url;
    }

    getOrder(): number {
        return this.order;
    }

    withOrder(newOrder: number): ProductImage {
        return new ProductImage(this.url, newOrder);
    }

    equals(other: ProductImage): boolean {
        return this.url === other.url && this.order === other.order;
    }
}
