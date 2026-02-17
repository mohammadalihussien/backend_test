import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { IUserRepository } from '../../domain/user/repositories/user.repository.interface';
import { User } from '../../domain/user/entities/user.entity';
import { Email } from '../../domain/user/value-objects/email.value-object';
import { Password } from '../../domain/user/value-objects/password.value-object';
import { Role } from '../../domain/user/enums/role.enum';

@Injectable()
export class UserRepository implements IUserRepository {
    constructor(private readonly prisma: PrismaService) { }

    async save(user: User): Promise<void> {
        await this.prisma.user.upsert({
            where: { id: user.getId() },
            create: {
                id: user.getId(),
                email: user.getEmail(),
                password: user.getPasswordHash(),
                role: user.getRole(),
            },
            update: {
                email: user.getEmail(),
                password: user.getPasswordHash(),
                role: user.getRole(),
            },
        });
    }

    async findById(id: string): Promise<User | null> {
        const userData = await this.prisma.user.findUnique({
            where: { id },
        });

        if (!userData) {
            return null;
        }

        return this.toDomain(userData);
    }

    async findByEmail(email: string): Promise<User | null> {
        const userData = await this.prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (!userData) {
            return null;
        }

        return this.toDomain(userData);
    }

    async existsByEmail(email: string): Promise<boolean> {
        const count = await this.prisma.user.count({
            where: { email: email.toLowerCase() },
        });
        return count > 0;
    }

    private toDomain(data: any): User {
        const email = new Email(data.email);
        const password = Password.fromHash(data.password);
        const role = data.role as Role;

        return new User(
            data.id,
            email,
            password,
            role,
            data.createdAt,
            data.updatedAt,
        );
    }
}
