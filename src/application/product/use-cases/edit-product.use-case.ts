import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
    Inject,
} from '@nestjs/common';
import * as productRepositoryInterface from '../../../domain/product/repositories/product.repository.interface';
import * as fileStorageInterface from '../../../domain/common/interfaces/file-storage.interface';
import { ProductDomainService } from '../../../domain/product/services/product.domain-service';
import { ProductImage } from '../../../domain/product/value-objects/product-image.value-object';

export interface EditProductDto {
    productId: string;
    userId: string;
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    newImages?: Express.Multer.File[];
    deleteImageOrders?: number[];
    replaceImages?: { order: number; file: Express.Multer.File }[];
    reorderImages?: { url: string; order: number }[];
}

export interface EditProductResult {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    images: { url: string; order: number }[];
    updatedAt: Date;
}

@Injectable()
export class EditProductUseCase {
    constructor(
        @Inject('IProductRepository')
        private readonly productRepository: productRepositoryInterface.IProductRepository,
        @Inject('IFileStorage')
        private readonly fileStorage: fileStorageInterface.IFileStorage,
        private readonly productDomainService: ProductDomainService,
    ) { }

    async execute(dto: EditProductDto): Promise<EditProductResult> {
        // Find product
        const product = await this.productRepository.findById(dto.productId);
        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // Check ownership
        if (!product.canBeEditedBy(dto.userId)) {
            throw new ForbiddenException('You can only edit your own products');
        }

        // Consolidated image management
        const imagesToDelete: string[] = [];
        const uploadedImages: string[] = []; // Track uploaded images for rollback

        try {
            // Step 1: Collect images to delete
            if (dto.deleteImageOrders && dto.deleteImageOrders.length > 0) {
                const currentImages = product.getImages();
                dto.deleteImageOrders.forEach((order) => {
                    const imageToDelete = currentImages.find((img) => img.getOrder() === order);
                    if (imageToDelete) {
                        imagesToDelete.push(imageToDelete.getUrl());
                    }
                });
            }

            // Step 2: Handle image replacements (collect old images + upload new)
            if (dto.replaceImages && dto.replaceImages.length > 0) {
                for (const replacement of dto.replaceImages) {
                    const currentImages = product.getImages();
                    const imageToReplace = currentImages.find(
                        (img) => img.getOrder() === replacement.order,
                    );
                    if (imageToReplace) {
                        imagesToDelete.push(imageToReplace.getUrl());
                    }

                    try {
                        const newImageUrl = await this.fileStorage.save(replacement.file);
                        uploadedImages.push(newImageUrl);
                        this.productDomainService.replaceImageAtOrder(
                            product,
                            replacement.order,
                            newImageUrl,
                        );
                    } catch (error) {
                        throw new BadRequestException(`Failed to upload replacement image: ${error.message}`);
                    }
                }
            }

            // Step 3: Process deletions and additions together
            if (dto.deleteImageOrders && dto.deleteImageOrders.length > 0) {
                try {
                    this.productDomainService.deleteImages(product, dto.deleteImageOrders);
                } catch (error) {
                    throw new BadRequestException(error.message);
                }
            }

            if (dto.newImages && dto.newImages.length > 0) {
                try {
                    const uploadedImageUrls = await Promise.all(
                        dto.newImages.map((file) => this.fileStorage.save(file))
                    );
                    uploadedImages.push(...uploadedImageUrls);

                    const newProductImages = uploadedImageUrls.map(
                        (url, index) => new ProductImage(url, index),
                    );

                    this.productDomainService.addImages(product, newProductImages);
                } catch (error) {
                    throw new BadRequestException(error.message);
                }
            }

            // Step 4: Reorder images if requested
            if (dto.reorderImages && dto.reorderImages.length > 0) {
                try {
                    this.productDomainService.reorderImages(product, dto.reorderImages);
                } catch (error) {
                    throw new BadRequestException(error.message);
                }
            }

            // Step 5: Update product details if provided
            if (dto.name || dto.description || dto.price !== undefined || dto.stock !== undefined) {
                try {
                    product.updateDetails(
                        dto.name ?? product.getName(),
                        dto.description ?? product.getDescription(),
                        dto.price ?? product.getPrice(),
                        dto.stock ?? product.getStock(),
                    );
                } catch (error) {
                    throw new BadRequestException(error.message);
                }
            }

            // Step 6: Save product to database first
            try {
                await this.productRepository.save(product);
            } catch (error) {
                throw new Error(`Failed to save product to database: ${error.message}`);
            }

            // Step 7: Delete old images from storage after successful save
            if (imagesToDelete.length > 0) {
                try {
                    await this.fileStorage.deleteMultiple(imagesToDelete);
                } catch (error) {
                    // Log error but don't fail the request - product is already saved
                    console.error('Failed to delete old images from storage:', error);
                }
            }

            return {
                id: product.getId(),
                name: product.getName(),
                description: product.getDescription(),
                price: product.getPrice(),
                stock: product.getStock(),
                images: product.getImages().map((img) => ({
                    url: img.getUrl(),
                    order: img.getOrder(),
                })),
                updatedAt: product.getUpdatedAt(),
            };
        } catch (error) {
            // Rollback: Delete any uploaded images if operation failed
            if (uploadedImages.length > 0) {
                try {
                    await this.fileStorage.deleteMultiple(uploadedImages);
                } catch (rollbackError) {
                    console.error('Failed to rollback uploaded images:', rollbackError);
                }
            }

            // Re-throw the error with proper message
            throw error;
        }
    }
}
