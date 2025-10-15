import { type ContactModel } from "../../../../domain/models/contact";

export interface EditContactRepository {
  edit(contactData: ContactModel): Promise<ContactModel>;
}
