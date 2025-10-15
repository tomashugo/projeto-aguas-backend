import { type ContactModel } from "../../../domain/models/contact";
import { type EditContact } from "../../../domain/usecases/edit-contact";
import { type EditContactRepository } from "../../protocols/db/contact/edit-contact-repository";

export class DbEditContact implements EditContact {
  constructor(private readonly editContactRepository: EditContactRepository) {}

  async edit(contactData: ContactModel): Promise<ContactModel> {
    const contact = await this.editContactRepository.edit(contactData);
    return contact;
  }
}
