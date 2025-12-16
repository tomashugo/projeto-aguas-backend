import { ObjectId } from "mongodb";

import { MongoHelper } from "../helpers/mongo-helper";
import { AccountPostgresqlRepository } from "../../postgresql/account/account-postgresql-repository";

import { type AddAccountRepository } from "../../../../data/protocols/db/account/add-account-repository";
import { type LoadAccountByAccessTokenRepository } from "../../../../data/protocols/db/account/load-account-by-access-token-repository";
import { type LoadAccountByEmailRepository } from "../../../../data/protocols/db/account/load-account-by-email-repository";
import { type UpdateAccessTokenRepository } from "../../../../data/protocols/db/account/update-access-token-repository";
import { type ListAccountRepository } from "../../../../data/protocols/db/account/list-account-repository";
import { type LoadAccountByIdRepository } from "../../../../data/protocols/db/account/load-account-by-id-repository";
import { type EditAccountRepository } from "../../../../data/protocols/db/account/edit-account-repository";
import { type AccountModel } from "../../../../domain/models/account";
import { type AddAccountModel } from "../../../../domain/usecases/add-account";

export class AccountMongoRepository
  implements
    AddAccountRepository,
    LoadAccountByEmailRepository,
    UpdateAccessTokenRepository,
    LoadAccountByAccessTokenRepository,
    ListAccountRepository,
    LoadAccountByIdRepository,
    EditAccountRepository
{
  private postgresRepo = new AccountPostgresqlRepository();
  async loadByAccessToken(accessToken: string): Promise<AccountModel | null> {
    const accountCollection = await MongoHelper.getCollection("accounts");
    const account = await accountCollection.findOne({ accessToken });
    console.log("Account found:", account);
    return MongoHelper.map(account);
  }

  async loadById(id: string): Promise<AccountModel | null> {
    const accountCollection = await MongoHelper.getCollection("accounts");
    const account = await accountCollection.findOne({ _id: new ObjectId(id) });
    return account && MongoHelper.map(account);
  }

  async add(accountData: AddAccountModel): Promise<AccountModel> {
    // Escrever no MongoDB (atual)
    const accountCollection = await MongoHelper.getCollection("accounts");
    const result = await accountCollection.insertOne({
      ...accountData,
      userType: accountData.userType ?? "ADMIN",
      tokenVersion: 0,
      accessToken: null,
    } as any);
    const id = result.insertedId;

    const account = await accountCollection.findOne({
      _id: id,
    });
    const mongoResult = MongoHelper.map(account);

    // Escrever no PostgreSQL (novo) - com tratamento de erro
    try {
      await this.postgresRepo.add(accountData);
      console.log(`Account ${accountData.email} synced to PostgreSQL`);
    } catch (error) {
      console.error(
        `Failed to sync account ${accountData.email} to PostgreSQL:`,
        error
      );
      // Continuar com MongoDB mesmo se PostgreSQL falhar
    }

    return mongoResult;
  }

  async loadByEmail(email: string): Promise<AccountModel | null> {
    const accountCollection = await MongoHelper.getCollection("accounts");
    const account = await accountCollection.findOne({ email });
    return MongoHelper.map(account);
  }

  async updateAccessToken(id: string, token: string): Promise<void> {
    const accountCollection = await MongoHelper.getCollection("accounts");
    await accountCollection.updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          accessToken: token,
        },
      }
    );
  }

  async list(): Promise<AccountModel[]> {
    const accountCollection = await MongoHelper.getCollection("accounts");
    const accounts = await accountCollection.find({}).toArray();
    return accounts.map((account) => MongoHelper.map(account));
  }

  async edit(
    id: string,
    accountData: Partial<AccountModel>
  ): Promise<AccountModel | null> {
    const accountCollection = await MongoHelper.getCollection("accounts");

    const updateData: any = {};
    if (accountData.name) updateData.name = accountData.name;
    if (accountData.email) updateData.email = accountData.email;
    if (accountData.userType) updateData.userType = accountData.userType;
    if (accountData.contractId !== undefined)
      updateData.contractId = accountData.contractId;
    if (accountData.password) updateData.password = accountData.password;

    await accountCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    const updatedAccount = await accountCollection.findOne({
      _id: new ObjectId(id),
    });
    return updatedAccount ? MongoHelper.map(updatedAccount) : null;
  }
}
