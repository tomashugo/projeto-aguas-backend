import { type ContactModel } from "../models/contact";

export interface LoadContact {
  load(id: string): Promise<ContactModel | null>;
}
