export interface AccountModel {
  id: string
  name: string
  email: string
  password: string
  tokenVersion: number
  accessToken?: string | null
  root: boolean
  contractId?: string | null
  createdAt: Date
  updatedAt: Date
}
