import { type AccountModel } from '../../../domain/models/account'
import { LoadAccountByEmail } from '../../../domain/usecases/load-account-by-email'
import { LoadAccountByEmailRepository } from '../../protocols/db/account/load-account-by-email-repository'

export class DbLoadAccountByEmail implements LoadAccountByEmail {
  constructor (
    private readonly loadAccountByEmailRepository: LoadAccountByEmailRepository ) { }

  async loadByEmail (email: string): Promise<AccountModel | null> {
    return await this.loadAccountByEmailRepository.loadByEmail(email)
  }
}
