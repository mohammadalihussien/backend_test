import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as userRepositoryInterface from '../../../domain/user/repositories/user.repository.interface';

export interface LoginUserDto {
    email: string;
    password: string;
}

export interface LoginUserResult {
    accessToken: string;
    user: {
        id: string;
        email: string;
        role: string;
    };
}

@Injectable()
export class LoginUserUseCase {
    constructor(
        @Inject('IUserRepository')
        private readonly userRepository: userRepositoryInterface.IUserRepository,
        private readonly jwtService: JwtService,
    ) { }

    async execute(dto: LoginUserDto): Promise<LoginUserResult> {
        // Find user by email
        const user = await this.userRepository.findByEmail(dto.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Validate password
        const isPasswordValid = await user.validatePassword(dto.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate JWT token
        const payload = {
            sub: user.getId(),
            email: user.getEmail(),
            role: user.getRole(),
        };

        const accessToken = this.jwtService.sign(payload);

        return {
            accessToken,
            user: {
                id: user.getId(),
                email: user.getEmail(),
                role: user.getRole(),
            },
        };
    }
}
