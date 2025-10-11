import { ContactTypeModel } from '../../../../domain/models/contact-type'
import { CreateContactTypeModel } from '../../../../domain/usecases/create-contact-type'

export interface CreateContactTypeRepository {
  create (contactTypeData: CreateContactTypeModel): Promise<ContactTypeModel>
}
