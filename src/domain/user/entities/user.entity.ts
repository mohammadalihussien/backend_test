import { Email } from '../value-objects/email.value-object';
import { Password } from '../value-objects/password.value-object';
import { Role } from '../enums/role.enum';

export class User {
    private readonly id: string;
    private readonly email: Email;
    private readonly password: Password;
    private readonly role: Role;
    private readonly createdAt: Date;
    private readonly updatedAt: Date;

    constructor(
        id: string,
        email: Email,
        password: Password,
        role: Role,
        createdAt: Date = new Date(),
        updatedAt: Date = new Date(),
    ) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.role = role;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    static async create(
        id: string,
        email: string,
        plainPassword: string,
        role: Role,
    ): Promise<User> {
        const emailVO = new Email(email);
        const passwordVO = await Password.create(plainPassword);
        return new User(id, emailVO, passwordVO, role);
    }

    async validatePassword(plainPassword: string): Promise<boolean> {
        return this.password.compare(plainPassword);
    }

    hasRole(role: Role): boolean {
        return this.role === role;
    }

    isMerchant(): boolean {
        return this.role === Role.MERCHANT;
    }

    isCustomer(): boolean {
        return this.role === Role.CUSTOMER;
    }

    getId(): string {
        return this.id;
    }

    getEmail(): string {
        return this.email.getValue();
    }

    getPasswordHash(): string {
        return this.password.getHash();
    }

    getRole(): Role {
        return this.role;
    }

    getCreatedAt(): Date {
        return this.createdAt;
    }

    getUpdatedAt(): Date {
        return this.updatedAt;
    }
}
