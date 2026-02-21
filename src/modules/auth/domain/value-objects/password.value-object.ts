import * as bcrypt from 'bcrypt';

export class Password {
    private readonly hashedValue: string;

    private constructor(hashedValue: string) {
        this.hashedValue = hashedValue;
    }

    static async create(plainPassword: string): Promise<Password> {
        this.validate(plainPassword);
        const hashedValue = await bcrypt.hash(plainPassword, 10);
        return new Password(hashedValue);
    }

    static fromHash(hashedValue: string): Password {
        return new Password(hashedValue);
    }

    private static validate(password: string): void {
        if (!password) {
            throw new Error('Password is required');
        }

        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }
    }

    async compare(plainPassword: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, this.hashedValue);
    }

    getHash(): string {
        return this.hashedValue;
    }
}
