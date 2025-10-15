import { ContactModel } from "../../../../domain/models/contact";

export interface ListContactRepository {
  list(): Promise<ContactModel[]>;
}
