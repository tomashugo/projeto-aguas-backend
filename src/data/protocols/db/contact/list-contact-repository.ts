import { ContactModel } from "../../../../domain/models/contact";

export interface ListContactRepository {
  list(contractId?: string): Promise<ContactModel[]>;
}
