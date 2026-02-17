import { IsString, IsNumber, IsOptional, IsArray, Min, IsInt } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class EditProductDto {
    @ApiProperty({
        example: 'Updated Product Name',
        description: 'Product name',
        required: false
    })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({
        example: 'Updated product description',
        description: 'Product description',
        required: false
    })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        example: 149.99,
        description: 'Product price',
        minimum: 0,
        required: false
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    price?: number;

    @ApiProperty({
        example: 25,
        description: 'Stock quantity',
        minimum: 0,
        required: false
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    stock?: number;

    @ApiProperty({
        example: [0, 2],
        description: 'Array of image order numbers to delete (e.g., "0,1,2" or ["0","1","2"])',
        type: [Number],
        required: false
    })
    @IsOptional()
    @Transform(({ value }) => {
        // Handle empty string from multipart form data
        if (value === '' || value === null || value === undefined) {
            return undefined;
        }
        // Handle comma-separated string or array
        if (typeof value === 'string') {
            return value.split(',').map(v => parseInt(v.trim(), 10));
        }
        if (Array.isArray(value)) {
            return value.map(v => typeof v === 'string' ? parseInt(v, 10) : v);
        }
        return value;
    })
    @IsArray()
    @IsInt({ each: true })
    deleteImageOrders?: number[];

    @ApiProperty({
        example: JSON.stringify([
            { url: '/uploads/products/img1.jpg', order: 2 },
            { url: '/uploads/products/img2.jpg', order: 0 },
            { url: '/uploads/products/img3.jpg', order: 1 }
        ]),
        description: 'JSON string of image reordering data. Must include ALL current images with their new order positions.',
        required: false
    })
    @IsOptional()
    @Transform(({ value }) => {
        // Handle empty string from multipart form data
        if (value === '' || value === null || value === undefined) {
            return undefined;
        }
        // Parse JSON string from multipart form data
        if (typeof value === 'string') {
            try {
                return JSON.parse(value);
            } catch {
                return value;
            }
        }
        return value;
    })
    @IsArray()
    reorderImages?: { url: string; order: number }[];
}
