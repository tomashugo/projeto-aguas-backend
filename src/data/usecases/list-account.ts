import { type ListAccountRepository } from "../protocols/db/account/list-account-repository";
import { type ListAccount } from "../../domain/usecases/list-account";

export class DbListAccount implements ListAccount {
  constructor(private readonly listAccountRepository: ListAccountRepository) {}

  async list(): Promise<any[]> {
    const accounts = await this.listAccountRepository.list();
    return accounts;
  }
}
