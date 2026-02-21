export interface IFileStorage {
    save(file: Express.Multer.File): Promise<string>;
    delete(url: string): Promise<void>;
    deleteMultiple(urls: string[]): Promise<void>;
}
