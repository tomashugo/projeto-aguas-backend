import { type AccountModel } from '../models/account'

export interface AddAccountModel {
  name: string
  email: string
  password: string
  root?: boolean
  contractId?: string | null
}

export interface AddAccount {
  add (account: AddAccountModel): Promise<AccountModel>
}
