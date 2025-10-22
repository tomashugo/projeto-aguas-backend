import { ContactModel } from "../models/contact";

export interface ListContact {
  list(contractId?: string): Promise<ContactModel[]>;
}
