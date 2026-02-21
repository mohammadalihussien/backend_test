import { IsString, IsNumber, IsNotEmpty, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
    @ApiProperty({
        example: 'Gaming Laptop',
        description: 'Product name'
    })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({
        example: 'High-performance gaming laptop with RTX 4090',
        description: 'Product description'
    })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({
        example: 2499.99,
        description: 'Product price',
        minimum: 0
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    price: number;

    @ApiProperty({
        example: 15,
        description: 'Stock quantity',
        minimum: 0
    })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    stock: number;
}
