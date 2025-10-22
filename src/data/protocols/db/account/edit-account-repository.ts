import { type AccountModel } from "../../../../domain/models/account";

export interface EditAccountRepository {
  edit(
    id: string,
    accountData: Partial<AccountModel>
  ): Promise<AccountModel | null>;
}
