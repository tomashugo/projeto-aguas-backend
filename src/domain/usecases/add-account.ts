import { type AccountModel } from "../models/account";
import { UserType } from "../models/user-type";

export interface AddAccountModel {
  name: string;
  email: string;
  password: string;
  root?: boolean;
  userType?: UserType;
  contractId?: string | null;
}

export interface AddAccount {
  add(account: AddAccountModel): Promise<AccountModel>;
}
