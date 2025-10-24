import { type AccountModel } from "../models/account";

export interface EditAccountModel {
  name?: string;
  email?: string;
  userType?: string;
  contractId?: string | null;
  password?: string;
  passwordConfirmation?: string;
}

export interface EditAccount {
  edit(id: string, accountData: EditAccountModel): Promise<AccountModel | null>;
}
