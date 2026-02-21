import { Module } from '@nestjs/common';
import { ProductController } from './presentation/product.controller';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case';
import { EditProductUseCase } from './application/use-cases/edit-product.use-case';
import { ProductRepository } from './infrastructure/product.repository';
import { FileStorageService } from '../../shared/infrastructure/storage/file-storage.service';
import { ProductDomainService } from './domain/services/product.domain-service';
import { DatabaseModule } from '../../shared/database.module';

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
