import { type AccountModel } from '../../../domain/models/account'
import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import { type LoadAccountByAccessTokenRepository } from '../../protocols/db/account/load-account-by-access-token-repository'

export class DbLoadAccountByAccessToken implements LoadAccountByAccessToken {
  constructor (
    private readonly loadAccountByAccessTokenRepository: LoadAccountByAccessTokenRepository
  ) { }

  async loadByAccessToken (accessToken: string): Promise<AccountModel | null> {
    return await this.loadAccountByAccessTokenRepository.loadByAccessToken(accessToken)
  }
}
