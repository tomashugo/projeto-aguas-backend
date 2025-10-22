import { ContactModel } from "../../../domain/models/contact";
import { ListContact } from "../../../domain/usecases/list-contact";
import { ListContactRepository } from "../../protocols/db/contact/list-contact-repository";

export class DbListContact implements ListContact {
  constructor(private readonly listContactRepository: ListContactRepository) {}

  async list(contractId?: string): Promise<ContactModel[]> {
    const contacts = await this.listContactRepository.list(contractId);
    return contacts;
  }
}
