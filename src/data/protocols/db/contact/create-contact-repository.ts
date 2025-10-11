import { ContactModel } from '../../../../domain/models/contact'
import { CreateContactModel } from '../../../../domain/usecases/create-contact'

export interface CreateContactRepository {
  create (contactData: CreateContactModel): Promise<ContactModel>
}
