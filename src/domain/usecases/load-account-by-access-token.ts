import { type AccountModel } from '../models/account'

export interface LoadAccountByAccessToken {
  loadByAccessToken (accessToken: string): Promise<AccountModel | null>
}
