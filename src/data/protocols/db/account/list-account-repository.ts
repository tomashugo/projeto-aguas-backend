import { type AccountModel } from "../../../../domain/models/account";

export interface ListAccountRepository {
  list(): Promise<AccountModel[]>;
}
