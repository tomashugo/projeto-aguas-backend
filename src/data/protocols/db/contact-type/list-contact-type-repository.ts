import { ContactTypeModel } from "../../../../domain/models/contact-type";

export interface ListContactTypeRepository {
  list(): Promise<ContactTypeModel[]>;
}
