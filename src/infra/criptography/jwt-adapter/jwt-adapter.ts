import jwt from 'jsonwebtoken'

import { Encrypter } from "../../../data/protocols/criptography/encrypter"

export class JwtAdapter implements Encrypter {
    constructor (private readonly secret: string) {}

    async encrypt(id: string, tv: Number): Promise<string> {
        const accessToken = await jwt.sign({id, tv}, this.secret, {expiresIn: '1d', algorithm: 'HS256'})
        return accessToken
    }
}