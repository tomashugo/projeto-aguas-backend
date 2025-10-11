import { type ContactModel } from '../models/contact'

export interface CreateContactModel {
  name: string
  email: string
  nickname: string
  note: string
  contractId: string
  typeId: string
}

export interface CreateContact {
  create (contact: CreateContactModel): Promise<ContactModel>
}

