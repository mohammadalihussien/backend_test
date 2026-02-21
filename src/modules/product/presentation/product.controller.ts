import {
    Controller,
    Post,
    Patch,
    Param,
    Body,
    UseGuards,
    Request,
    UseInterceptors,
    UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/presentation/guards/roles.guard';
import { Roles } from '../../auth/presentation/decorators/roles.decorator';
import { Role } from '../../auth/domain/enums/role.enum';
import { CreateProductUseCase } from '../application/use-cases/create-product.use-case';
import { EditProductUseCase } from '../application/use-cases/edit-product.use-case';
import { CreateProductDto } from './dto/create-product.dto';
import { EditProductDto } from './dto/edit-product.dto';

@ApiTags('Products')
@ApiBearerAuth('JWT-auth')
@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductController {
    constructor(
        private readonly createProductUseCase: CreateProductUseCase,
        private readonly editProductUseCase: EditProductUseCase,
    ) { }

    @Post()
    @Roles(Role.MERCHANT)
    @UseInterceptors(FilesInterceptor('images', 5))
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Create a new product',
        description: 'Create a new product with 1-5 images. Only MERCHANT role can create products. Product is automatically assigned to the authenticated merchant.'
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['name', 'description', 'price', 'stock', 'images'],
            properties: {
                name: { type: 'string', example: 'Gaming Laptop' },
                description: { type: 'string', example: 'High-performance gaming laptop with RTX 4090' },
                price: { type: 'number', example: 2499.99 },
                stock: { type: 'number', example: 15 },
                images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    minItems: 1,
                    maxItems: 5,
                    description: '1-5 product images (required)'
                }
            }
        }
    })
    @ApiResponse({
        status: 201,
        description: 'Product successfully created',
        schema: {
            example: {
                id: '550e8400-e29b-41d4-a716-446655440000',
                name: 'Gaming Laptop',
                description: 'High-performance gaming laptop with RTX 4090',
                price: 2499.99,
                stock: 15,
                merchantId: 'merchant-user-id',
                images: [
                    { url: '/uploads/products/image-0.jpg', order: 0 },
                    { url: '/uploads/products/image-1.jpg', order: 1 }
                ],
                createdAt: '2026-02-17T21:00:00.000Z'
            }
        }
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid input or business rule violation',
        schema: {
            examples: {
                noImages: {
                    value: {
                        statusCode: 400,
                        message: 'At least 1 image is required for a product',
                        error: 'Bad Request'
                    }
                },
                tooManyImages: {
                    value: {
                        statusCode: 400,
                        message: 'Maximum 5 images allowed per product',
                        error: 'Bad Request'
                    }
                }
            }
        }
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token'
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Only MERCHANT role can create products'
    })
    async createProduct(
        @Body() createProductDto: CreateProductDto,
        @UploadedFiles() files: Express.Multer.File[],
        @Request() req: any,
    ) {
        return this.createProductUseCase.execute({
            merchantId: req.user.userId,
            name: createProductDto.name,
            description: createProductDto.description,
            price: createProductDto.price,
            stock: createProductDto.stock,
            images: files,
        });
    }

    @Patch(':id')
    @Roles(Role.MERCHANT)
    @UseInterceptors(FilesInterceptor('images', 5))
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Edit an existing product',
        description: 'Update product details and/or manage images (add, delete). Only the product owner can edit. Business rules: minimum 1 image, maximum 5 images.'
    })
    @ApiParam({ name: 'id', description: 'Product ID', example: '550e8400-e29b-41d4-a716-446655440000' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'Updated Product Name' },
                description: { type: 'string', example: 'Updated description' },
                price: { type: 'number', example: 149.99 },
                stock: { type: 'number', example: 25 },
                images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    maxItems: 5,
                    description: 'New images to add (max 5 total)'
                },
                deleteImageOrders: {
                    type: 'array',
                    items: { type: 'number' },
                    example: [0, 2],
                    description: 'Array of image order numbers to delete'
                },
                reorderImages: {
                    type: 'string',
                    example: JSON.stringify([
                        { url: '/uploads/products/img1.jpg', order: 2 },
                        { url: '/uploads/products/img2.jpg', order: 0 },
                        { url: '/uploads/products/img3.jpg', order: 1 }
                    ]),
                    description: 'JSON string of image reordering. Must include ALL current images with new order positions.'
                }
            }
        }
    })
    @ApiResponse({
        status: 200,
        description: 'Product successfully updated',
        schema: {
            example: {
                id: '550e8400-e29b-41d4-a716-446655440000',
                name: 'Updated Product Name',
                description: 'Updated description',
                price: 149.99,
                stock: 25,
                images: [
                    { url: '/uploads/products/image-0.jpg', order: 0 }
                ],
                updatedAt: '2026-02-17T21:30:00.000Z'
            }
        }
    })
    @ApiResponse({
        status: 400,
        description: 'Business rule violation',
        schema: {
            examples: {
                minImages: {
                    value: {
                        statusCode: 400,
                        message: 'Product must have at least 1 image',
                        error: 'Bad Request'
                    }
                },
                maxImages: {
                    value: {
                        statusCode: 400,
                        message: 'Product cannot have more than 5 images',
                        error: 'Bad Request'
                    }
                }
            }
        }
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - You can only edit your own products'
    })
    @ApiResponse({
        status: 404,
        description: 'Product not found'
    })
    async editProduct(
        @Param('id') productId: string,
        @Body() editProductDto: EditProductDto,
        @UploadedFiles() files: Express.Multer.File[],
        @Request() req: any,
    ) {
        return this.editProductUseCase.execute({
            productId,
            userId: req.user.userId,
            name: editProductDto.name,
            description: editProductDto.description,
            price: editProductDto.price,
            stock: editProductDto.stock,
            newImages: files,
            deleteImageOrders: editProductDto.deleteImageOrders,
            reorderImages: editProductDto.reorderImages,
        });
    }
}
