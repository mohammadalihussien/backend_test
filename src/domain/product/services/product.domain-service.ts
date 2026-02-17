import { Product } from '../entities/product.entity';
import { ProductImage } from '../value-objects/product-image.value-object';

export class ProductDomainService {
    addImages(product: Product, newImages: ProductImage[]): void {
        const currentImages = product.getImages();
        const totalImages = currentImages.length + newImages.length;

        if (totalImages > 5) {
            throw new Error(
                `Cannot add ${newImages.length} images. Maximum 5 images allowed. Current: ${currentImages.length}`,
            );
        }

        const nextOrder = currentImages.length;
        const reorderedNewImages = newImages.map(
            (img, index) => new ProductImage(img.getUrl(), nextOrder + index),
        );

        product.setImages([...currentImages, ...reorderedNewImages]);
    }

    deleteImage(product: Product, order: number): void {
        const currentImages = product.getImages();

        if (currentImages.length <= 1) {
            throw new Error('Cannot delete image. Product must have at least 1 image');
        }

        const filteredImages = currentImages.filter((img) => img.getOrder() !== order);

        // Reorder remaining images
        const reorderedImages = filteredImages.map(
            (img, index) => new ProductImage(img.getUrl(), index),
        );

        product.setImages(reorderedImages);
    }

    deleteImages(product: Product, orders: number[]): void {
        const currentImages = product.getImages();
        const remainingCount = currentImages.length - orders.length;

        if (remainingCount < 1) {
            throw new Error(
                `Cannot delete ${orders.length} images. Product must have at least 1 image`,
            );
        }

        const filteredImages = currentImages.filter(
            (img) => !orders.includes(img.getOrder()),
        );

        // Reorder remaining images
        const reorderedImages = filteredImages.map(
            (img, index) => new ProductImage(img.getUrl(), index),
        );

        product.setImages(reorderedImages);
    }

    replaceImageAtOrder(product: Product, order: number, newImageUrl: string): void {
        const currentImages = product.getImages();
        const imageIndex = currentImages.findIndex((img) => img.getOrder() === order);

        if (imageIndex === -1) {
            throw new Error(`No image found at order ${order}`);
        }

        const updatedImages = [...currentImages];
        updatedImages[imageIndex] = new ProductImage(newImageUrl, order);

        product.setImages(updatedImages);
    }

    reorderImages(product: Product, newOrder: { url: string; order: number }[]): void {
        const currentImages = product.getImages();

        if (newOrder.length !== currentImages.length) {
            throw new Error('Reorder must include all current images');
        }

        const reorderedImages = newOrder.map(
            (item) => new ProductImage(item.url, item.order),
        );

        product.setImages(reorderedImages);
    }

    replaceAllImages(product: Product, newImages: ProductImage[]): void {
        if (newImages.length < 1 || newImages.length > 5) {
            throw new Error('Product must have between 1 and 5 images');
        }

        const reorderedImages = newImages.map(
            (img, index) => new ProductImage(img.getUrl(), index),
        );

        product.setImages(reorderedImages);
    }
}
