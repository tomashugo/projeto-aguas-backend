import { ContactTypeModel } from "../../../domain/models/contact-type";
import { ListContactTypeRepository } from "../../protocols/db/contact-type/list-contact-type-repository";
import { ListContactType } from "../../../domain/usecases/list-contact-type";

export class DbListContactType implements ListContactType {
  constructor(
    private readonly listContactTypeRepository: ListContactTypeRepository
  ) {}

  async list(): Promise<ContactTypeModel[]> {
    const contactTypes = await this.listContactTypeRepository.list();
    return contactTypes;
  }
}
