import { LoadAccountByEmailRepository } from "../../../data/protocols/db/account/load-account-by-email-repository";
import { UserExistsError } from "../../errors/user-exists-error";
import { AsyncValidation } from "../../protocols/async-validation";

export class UserNotExists implements AsyncValidation {
    constructor (
        private readonly fieldName: string, 
        private readonly loadByEmailRepository: LoadAccountByEmailRepository) 
    { }

    async validate (input: any): Promise<Error | null> {
        const account = await this.loadByEmailRepository.loadByEmail(input[this.fieldName])
        if (account?.id !== null) {
            return new UserExistsError(input[this.fieldName])
        }
        return null
    }
}