import { type ContactModel } from "../../../../domain/models/contact";

export interface LoadContactRepository {
  load(id: string): Promise<ContactModel | null>;
}
