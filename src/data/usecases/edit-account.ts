import { type EditAccountRepository } from "../protocols/db/account/edit-account-repository";
import { type Hasher } from "../protocols/criptography/hasher";
import {
  type EditAccount,
  type EditAccountModel,
} from "../../domain/usecases/edit-account";

export class DbEditAccount implements EditAccount {
  constructor(
    private readonly editAccountRepository: EditAccountRepository,
    private readonly hasher: Hasher
  ) {}

  async edit(id: string, accountData: EditAccountModel): Promise<any> {
    const dataToUpdate: any = { ...accountData };

    // Se senha foi fornecida, criptografar
    if (accountData.password) {
      dataToUpdate.password = await this.hasher.hash(accountData.password);
    }

    // Remover passwordConfirmation do objeto (não vai para o banco)
    delete dataToUpdate.passwordConfirmation;

    const account = await this.editAccountRepository.edit(id, dataToUpdate);
    return account;
  }
}
