import { IsEmail, IsString, MinLength, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../domain/user/enums/role.enum';

export class RegisterDto {
    @ApiProperty({
        example: 'merchant@example.com',
        description: 'User email address'
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        example: 'SecurePass123',
        description: 'User password (minimum 6 characters)',
        minLength: 6
    })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({
        enum: Role,
        example: Role.MERCHANT,
        description: 'User role (MERCHANT or CUSTOMER)'
    })
    @IsEnum(Role)
    role: Role;
}
