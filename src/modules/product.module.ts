import { Module } from '@nestjs/common';
import { ProductController } from '../presentation/product/product.controller';
import { CreateProductUseCase } from '../application/product/use-cases/create-product.use-case';
import { EditProductUseCase } from '../application/product/use-cases/edit-product.use-case';
import { ProductRepository } from '../infrastructure/persistence/product.repository';
import { FileStorageService } from '../infrastructure/storage/file-storage.service';
import { ProductDomainService } from '../domain/product/services/product.domain-service';
import { DatabaseModule } from './database.module';

@Module({
    imports: [DatabaseModule],
    controllers: [ProductController],
    providers: [
        CreateProductUseCase,
        EditProductUseCase,
        ProductDomainService,
        ProductRepository,
        FileStorageService,
        {
            provide: 'IProductRepository',
            useExisting: ProductRepository,
        },
        {
            provide: 'IFileStorage',
            useExisting: FileStorageService,
        },
    ],
})
export class ProductModule { }
