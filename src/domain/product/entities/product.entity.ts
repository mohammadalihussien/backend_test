import { ProductImage } from '../value-objects/product-image.value-object';

export class Product {
    private readonly id: string;
    private name: string;
    private description: string;
    private price: number;
    private stock: number;
    private readonly merchantId: string;
    private images: ProductImage[];
    private readonly createdAt: Date;
    private updatedAt: Date;

    constructor(
        id: string,
        name: string,
        description: string,
        price: number,
        stock: number,
        merchantId: string,
        images: ProductImage[],
        createdAt: Date = new Date(),
        updatedAt: Date = new Date(),
    ) {
        this.id = id;
        this.merchantId = merchantId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;

        this.updateDetails(name, description, price, stock);
        this.setImages(images);
    }

    static create(
        id: string,
        name: string,
        description: string,
        price: number,
        stock: number,
        merchantId: string,
        images: ProductImage[],
    ): Product {
        return new Product(
            id,
            name,
            description,
            price,
            stock,
            merchantId,
            images,
            new Date(),
            new Date(),
        );
    }

    updateDetails(
        name: string,
        description: string,
        price: number,
        stock: number,
    ): void {
        this.validateDetails(name, description, price, stock);
        this.name = name;
        this.description = description;
        this.price = price;
        this.stock = stock;
        this.updatedAt = new Date();
    }

    private validateDetails(
        name: string,
        description: string,
        price: number,
        stock: number,
    ): void {
        if (!name || name.trim().length === 0) {
            throw new Error('Product name is required');
        }

        if (!description || description.trim().length === 0) {
            throw new Error('Product description is required');
        }

        if (price < 0) {
            throw new Error('Product price must be non-negative');
        }

        if (stock < 0) {
            throw new Error('Product stock must be non-negative');
        }
    }

    setImages(images: ProductImage[]): void {
        this.validateImages(images);
        this.images = [...images];
        this.updatedAt = new Date();
    }

    private validateImages(images: ProductImage[]): void {
        if (!images || images.length === 0) {
            throw new Error('Product must have at least 1 image');
        }

        if (images.length > 5) {
            throw new Error('Product cannot have more than 5 images');
        }
    }

    isOwnedBy(userId: string): boolean {
        return this.merchantId === userId;
    }

    canBeEditedBy(userId: string): boolean {
        return this.isOwnedBy(userId);
    }

    getId(): string {
        return this.id;
    }

    getName(): string {
        return this.name;
    }

    getDescription(): string {
        return this.description;
    }

    getPrice(): number {
        return this.price;
    }

    getStock(): number {
        return this.stock;
    }

    getMerchantId(): string {
        return this.merchantId;
    }

    getImages(): ProductImage[] {
        return [...this.images];
    }

    getCreatedAt(): Date {
        return this.createdAt;
    }

    getUpdatedAt(): Date {
        return this.updatedAt;
    }
}
