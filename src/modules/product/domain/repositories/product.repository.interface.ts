import { Product } from '../entities/product.entity';

export interface IProductRepository {
    save(product: Product): Promise<void>;
    findById(id: string): Promise<Product | null>;
    findByMerchantId(merchantId: string): Promise<Product[]>;
    delete(id: string): Promise<void>;
}
