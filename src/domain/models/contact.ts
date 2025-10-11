export interface ContactModel {
  id: string
  name: string
  email: string | null
  nickname?: string | null
  note: string | null
  contractId: string
  typeId: string | null
  createdAt: Date
  updatedAt: Date
}
