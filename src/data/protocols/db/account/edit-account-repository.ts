import { type AccountModel } from "../../../../domain/models/account";

export interface EditAccountRepository {
  edit(
    id: string,
    accountData: Partial<AccountModel> & { password?: string }
  ): Promise<AccountModel | null>;
}
