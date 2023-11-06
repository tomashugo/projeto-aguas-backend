import { type AccountModel } from '../../../../domain/models/account'

export interface LoadAccountByAccessTokenRepository {
  loadByAccessToken (email: string): Promise<AccountModel | null>
}
