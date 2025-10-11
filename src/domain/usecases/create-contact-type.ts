import { type ContactTypeModel } from '../models/contact-type'

export interface CreateContactTypeModel {
  type: string
}

export interface CreateContactType {
  create (contactType: CreateContactTypeModel): Promise<ContactTypeModel>
}

