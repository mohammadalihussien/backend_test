import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { LoginUserUseCase } from 'src/application/auth/use-cases/login-user.use-case';
import { RegisterUserUseCase } from 'src/application/auth/use-cases/register-user.use-case';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly registerUserUseCase: RegisterUserUseCase,
        private readonly loginUserUseCase: LoginUserUseCase,
    ) { }

    @Post('register')
    @ApiOperation({
        summary: 'Register a new user',
        description: 'Create a new user account with email, password, and role (MERCHANT or CUSTOMER)'
    })
    @ApiBody({ type: RegisterDto })
    @ApiResponse({
        status: 201,
        description: 'User successfully registered',
        schema: {
            example: {
                id: '550e8400-e29b-41d4-a716-446655440000',
                email: 'merchant@example.com',
                role: 'MERCHANT',
                createdAt: '2026-02-17T21:00:00.000Z'
            }
        }
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid input data',
        schema: {
            example: {
                statusCode: 400,
                message: ['email must be an email', 'password must be longer than or equal to 6 characters'],
                error: 'Bad Request'
            }
        }
    })
    @ApiResponse({
        status: 409,
        description: 'User with this email already exists',
        schema: {
            example: {
                statusCode: 409,
                message: 'User with this email already exists',
                error: 'Conflict'
            }
        }
    })
    async register(@Body() registerDto: RegisterDto) {
        return this.registerUserUseCase.execute(registerDto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'User login',
        description: 'Authenticate user with email and password, returns JWT access token'
    })
    @ApiBody({ type: LoginDto })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        schema: {
            example: {
                accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                user: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    email: 'merchant@example.com',
                    role: 'MERCHANT'
                }
            }
        }
    })
    @ApiResponse({
        status: 401,
        description: 'Invalid credentials',
        schema: {
            example: {
                statusCode: 401,
                message: 'Invalid credentials',
                error: 'Unauthorized'
            }
        }
    })
    async login(@Body() loginDto: LoginDto) {
        return this.loginUserUseCase.execute(loginDto);
    }
}
