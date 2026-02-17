import { Injectable, ConflictException, Inject } from '@nestjs/common';
import * as userRepositoryInterface from '../../../domain/user/repositories/user.repository.interface';
import { User } from '../../../domain/user/entities/user.entity';
import { Role } from '../../../domain/user/enums/role.enum';
import { v4 as uuidv4 } from 'uuid';

export interface RegisterUserDto {
    email: string;
    password: string;
    role: Role;
}

export interface RegisterUserResult {
    id: string;
    email: string;
    role: Role;
    createdAt: Date;
}

@Injectable()
export class RegisterUserUseCase {
    constructor(
        @Inject('IUserRepository')
        private readonly userRepository: userRepositoryInterface.IUserRepository,
    ) { }

    async execute(dto: RegisterUserDto): Promise<RegisterUserResult> {
        // Check if user already exists
        const existingUser = await this.userRepository.findByEmail(dto.email);
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        // Create user domain entity
        const userId = uuidv4();
        const user = await User.create(userId, dto.email, dto.password, dto.role);

        // Save to repository
        await this.userRepository.save(user);

        return {
            id: user.getId(),
            email: user.getEmail(),
            role: user.getRole(),
            createdAt: user.getCreatedAt(),
        };
    }
}
