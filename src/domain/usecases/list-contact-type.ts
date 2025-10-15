import { type ContactTypeModel } from "../models/contact-type";

export interface ListContactType {
  list(): Promise<ContactTypeModel[]>;
}
