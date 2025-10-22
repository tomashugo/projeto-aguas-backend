import { type AccountModel } from "../models/account";

export interface EditAccountModel {
  name?: string;
  email?: string;
  userType?: string;
  contractId?: string | null;
}

export interface EditAccount {
  edit(id: string, accountData: EditAccountModel): Promise<AccountModel | null>;
}
