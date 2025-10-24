import { type AccountModel } from "../../../domain/models/account";
import {
  type AddAccount,
  type AddAccountModel,
} from "../../../domain/usecases/add-account";
import { type Hasher } from "../../protocols/criptography/hasher";
import { type AddAccountRepository } from "../../protocols/db/account/add-account-repository";

export class DbAddAccount implements AddAccount {
  constructor(
    private readonly hasher: Hasher,
    private readonly addAccountRepository: AddAccountRepository
  ) {}

  async add(accountData: AddAccountModel): Promise<AccountModel> {
    const hashedPassword = await this.hasher.hash(accountData.password);
    const account = await this.addAccountRepository.add(
      Object.assign({}, accountData, { password: hashedPassword })
    );
    return account;
  }
}
