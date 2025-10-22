import { type AccountModel } from "../models/account";

export interface ListAccount {
  list(): Promise<AccountModel[]>;
}
