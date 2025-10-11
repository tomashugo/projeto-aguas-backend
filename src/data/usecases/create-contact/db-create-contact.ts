import { ContactModel } from '../../../domain/models/contact'
import { CreateContact, CreateContactModel } from '../../../domain/usecases/create-contact'
import { CreateContactRepository } from '../../protocols/db/contact/create-contact-repository'
import { z } from 'zod'

export class DbCreateContact implements CreateContact {
  constructor (private readonly createContactRepository: CreateContactRepository) { }

  async create (contactData: CreateContactModel): Promise<ContactModel> {
    const CreateContactSchema = z.object({
      name: z.string(),
      email: z.string(),
      nickname: z.string(),
      note: z.string(),
      contractId: z.string(),
      typeId: z.string(),
    })

    try {
      CreateContactSchema.parse(contactData)
    } catch (err) {
      throw new Error('Invalid contact data')
    }

    const contact = await this.createContactRepository.create(Object.assign({}, contactData))
    return contact
  }
}
