import { Injectable } from '@nestjs/common';
import { IFileStorage } from '../../domain/common/interfaces/file-storage.interface';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FileStorageService implements IFileStorage {
    private readonly uploadDir = path.join(process.cwd(), 'uploads', 'products');

    constructor() {
        this.ensureUploadDirExists();
    }

    private async ensureUploadDirExists(): Promise<void> {
        try {
            await fs.access(this.uploadDir);
        } catch {
            await fs.mkdir(this.uploadDir, { recursive: true });
        }
    }

    async save(file: Express.Multer.File): Promise<string> {
        await this.ensureUploadDirExists();

        const fileExtension = path.extname(file.originalname);
        const fileName = `${uuidv4()}${fileExtension}`;
        const filePath = path.join(this.uploadDir, fileName);

        await fs.writeFile(filePath, file.buffer);

        // Return relative URL path
        return `/uploads/products/${fileName}`;
    }

    async delete(url: string): Promise<void> {
        try {
            // Extract filename from URL
            const fileName = path.basename(url);
            const filePath = path.join(this.uploadDir, fileName);

            await fs.unlink(filePath);
        } catch (error) {
            // Ignore errors if file doesn't exist
            console.warn(`Failed to delete file: ${url}`, error);
        }
    }

    async deleteMultiple(urls: string[]): Promise<void> {
        await Promise.all(urls.map((url) => this.delete(url)));
    }
}
