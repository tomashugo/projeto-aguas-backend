import { type EditAccountRepository } from "../protocols/db/account/edit-account-repository";
import {
  type EditAccount,
  type EditAccountModel,
} from "../../domain/usecases/edit-account";

export class DbEditAccount implements EditAccount {
  constructor(private readonly editAccountRepository: EditAccountRepository) {}

  async edit(id: string, accountData: EditAccountModel): Promise<any> {
    const account = await this.editAccountRepository.edit(id, accountData);
    return account;
  }
}
