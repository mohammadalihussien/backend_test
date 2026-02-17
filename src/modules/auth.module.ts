import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from '../presentation/auth/auth.controller';
import { JwtStrategy } from '../presentation/auth/strategies/jwt.strategy';
import { RegisterUserUseCase } from '../application/auth/use-cases/register-user.use-case';
import { LoginUserUseCase } from '../application/auth/use-cases/login-user.use-case';
import { UserRepository } from '../infrastructure/persistence/user.repository';
import { DatabaseModule } from './database.module';

@Module({
    imports: [
        DatabaseModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET') || 'default-secret',
                signOptions: {
                    expiresIn: '1h',
                },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController],
    providers: [
        JwtStrategy,
        RegisterUserUseCase,
        LoginUserUseCase,
        UserRepository,
        {
            provide: 'IUserRepository',
            useExisting: UserRepository,
        },
    ],
    exports: [JwtStrategy, PassportModule],
})
export class AuthModule { }
