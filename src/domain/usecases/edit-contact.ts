import { type ContactModel } from "../models/contact";

export interface EditContact {
  edit(contactData: ContactModel): Promise<ContactModel>;
}
