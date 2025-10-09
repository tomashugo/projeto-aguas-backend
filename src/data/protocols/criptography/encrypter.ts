export interface Encrypter {
    encrypt (value: string, tv: Number): Promise<string>    
}