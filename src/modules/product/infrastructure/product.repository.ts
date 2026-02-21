import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service';
import { IProductRepository } from '../domain/repositories/product.repository.interface';
import { Product } from '../domain/entities/product.entity';
import { ProductImage } from '../domain/value-objects/product-image.value-object';

@Injectable()
export class ProductRepository implements IProductRepository {
    constructor(private readonly prisma: PrismaService) { }

    async save(product: Product): Promise<void> {
        const images = product.getImages();

        await this.prisma.$transaction(async (tx) => {
            // Upsert product
            await tx.product.upsert({
                where: { id: product.getId() },
                create: {
                    id: product.getId(),
                    name: product.getName(),
                    description: product.getDescription(),
                    price: product.getPrice(),
                    stock: product.getStock(),
                    merchantId: product.getMerchantId(),
                },
                update: {
                    name: product.getName(),
                    description: product.getDescription(),
                    price: product.getPrice(),
                    stock: product.getStock(),
                },
            });

            // Delete all existing images
            await tx.productImage.deleteMany({
                where: { productId: product.getId() },
            });

            // Insert new images
            if (images.length > 0) {
                await tx.productImage.createMany({
                    data: images.map((img) => ({
                        productId: product.getId(),
                        url: img.getUrl(),
                        order: img.getOrder(),
                    })),
                });
            }
        });
    }

    async findById(id: string): Promise<Product | null> {
        const productData = await this.prisma.product.findUnique({
            where: { id },
            include: {
                images: {
                    orderBy: { order: 'asc' },
                },
            },
        });

        if (!productData) {
            return null;
        }

        return this.toDomain(productData);
    }

    async findByMerchantId(merchantId: string): Promise<Product[]> {
        const productsData = await this.prisma.product.findMany({
            where: { merchantId },
            include: {
                images: {
                    orderBy: { order: 'asc' },
                },
            },
        });

        return productsData.map((data) => this.toDomain(data));
    }

    async delete(id: string): Promise<void> {
        await this.prisma.product.delete({
            where: { id },
        });
    }

    private toDomain(data: any): Product {
        const images = data.images.map(
            (img: any) => new ProductImage(img.url, img.order),
        );

        return new Product(
            data.id,
            data.name,
            data.description,
            data.price,
            data.stock,
            data.merchantId,
            images,
            data.createdAt,
            data.updatedAt,
        );
    }
}
