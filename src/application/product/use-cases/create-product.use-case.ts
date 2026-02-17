import {
    Injectable,
    Inject,
} from '@nestjs/common';
import * as productRepositoryInterface from '../../../domain/product/repositories/product.repository.interface';
import * as fileStorageInterface from '../../../domain/common/interfaces/file-storage.interface';
import { Product } from '../../../domain/product/entities/product.entity';
import { ProductImage } from '../../../domain/product/value-objects/product-image.value-object';
import { v4 as uuidv4 } from 'uuid';

export interface CreateProductDto {
    merchantId: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    images?: Express.Multer.File[];
}

export interface CreateProductResult {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    merchantId: string;
    images: { url: string; order: number }[];
    createdAt: Date;
}

@Injectable()
export class CreateProductUseCase {
    constructor(
        @Inject('IProductRepository')
        private readonly productRepository: productRepositoryInterface.IProductRepository,
        @Inject('IFileStorage')
        private readonly fileStorage: fileStorageInterface.IFileStorage,
    ) { }

    async execute(dto: CreateProductDto): Promise<CreateProductResult> {
        // Upload images if provided
        let productImages: ProductImage[] = [];

        if (dto.images && dto.images.length > 0) {
            // Validate image count (1-5 images)
            if (dto.images.length > 5) {
                throw new Error('Maximum 5 images allowed per product');
            }

            // Upload all images
            const uploadedUrls = await Promise.all(
                dto.images.map((file) => this.fileStorage.save(file))
            );

            // Create ProductImage value objects
            productImages = uploadedUrls.map(
                (url, index) => new ProductImage(url, index)
            );
        } else {
            // If no images provided, we need at least one placeholder
            // For now, we'll require at least one image
            throw new Error('At least 1 image is required for a product');
        }

        // Create product domain entity
        const productId = uuidv4();
        const product = Product.create(
            productId,
            dto.name,
            dto.description,
            dto.price,
            dto.stock,
            dto.merchantId,
            productImages
        );

        // Save to repository
        await this.productRepository.save(product);

        return {
            id: product.getId(),
            name: product.getName(),
            description: product.getDescription(),
            price: product.getPrice(),
            stock: product.getStock(),
            merchantId: product.getMerchantId(),
            images: product.getImages().map((img) => ({
                url: img.getUrl(),
                order: img.getOrder(),
            })),
            createdAt: product.getCreatedAt(),
        };
    }
}
