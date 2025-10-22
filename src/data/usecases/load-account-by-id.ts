import { type LoadAccountByIdRepository } from "../protocols/db/account/load-account-by-id-repository";
import { type LoadAccountById } from "../../domain/usecases/load-account-by-id";

export class DbLoadAccountById implements LoadAccountById {
  constructor(
    private readonly loadAccountByIdRepository: LoadAccountByIdRepository
  ) {}

  async loadById(id: string): Promise<any> {
    const account = await this.loadAccountByIdRepository.loadById(id);
    return account;
  }
}
