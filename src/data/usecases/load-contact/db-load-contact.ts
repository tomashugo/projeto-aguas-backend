import { type ContactModel } from "../../../domain/models/contact";
import { type LoadContact } from "../../../domain/usecases/load-contact";
import { type LoadContactRepository } from "../../protocols/db/contact/load-contact-repository";

export class DbLoadContact implements LoadContact {
  constructor(private readonly loadContactRepository: LoadContactRepository) {}

  async load(id: string): Promise<ContactModel | null> {
    const contact = await this.loadContactRepository.load(id);
    return contact;
  }
}
