import { prisma } from "../helpers/prisma-client";
import { type AccountModel } from "../../../../domain/models/account";
import { type AddAccountModel } from "../../../../domain/usecases/add-account";
import { type AddAccountRepository } from "../../../../data/protocols/db/account/add-account-repository";
import { type LoadAccountByEmailRepository } from "../../../../data/protocols/db/account/load-account-by-email-repository";
import { type UpdateAccessTokenRepository } from "../../../../data/protocols/db/account/update-access-token-repository";
import { type LoadAccountByAccessTokenRepository } from "../../../../data/protocols/db/account/load-account-by-access-token-repository";
import { type ListAccountRepository } from "../../../../data/protocols/db/account/list-account-repository";
import { type LoadAccountByIdRepository } from "../../../../data/protocols/db/account/load-account-by-id-repository";
import { type EditAccountRepository } from "../../../../data/protocols/db/account/edit-account-repository";

export class AccountPostgresqlRepository
  implements
    AddAccountRepository,
    LoadAccountByEmailRepository,
    UpdateAccessTokenRepository,
    LoadAccountByAccessTokenRepository,
    ListAccountRepository,
    LoadAccountByIdRepository,
    EditAccountRepository
{
  async add(accountData: AddAccountModel): Promise<AccountModel> {
    // Validar contractId se fornecido
    if (accountData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: accountData.contractId },
      });
      if (!contract) {
        throw new Error("Invalid contractId");
      }
    }

    const result = await prisma.account.create({
      data: {
        name: accountData.name,
        email: accountData.email,
        password: accountData.password,
        root: accountData.root ?? false,
        userType: accountData.userType ?? "ADMIN",
        contractId: accountData.contractId ?? null,
        tokenVersion: 0,
      } as any,
    });

    return {
      ...result,
      userType: (result as any).userType,
    } as AccountModel;
  }

  async loadByEmail(email: string): Promise<AccountModel | null> {
    const account = await prisma.account.findUnique({
      where: { email },
      include: {
        contract: {
          include: {
            bases: true,
          },
        },
      },
    });
    return account
      ? ({
          ...account,
          userType: (account as any).userType,
          contract: account.contract
            ? {
                number: account.contract.number,
                contractor: account.contract.contractor,
              }
            : null,
        } as AccountModel)
      : null;
  }

  async loadById(id: string): Promise<AccountModel | null> {
    const account = await prisma.account.findUnique({
      where: { id },
    });
    return account
      ? ({
          ...account,
          userType: (account as any).userType,
        } as AccountModel)
      : null;
  }

  async loadByAccessToken(accessToken: string): Promise<AccountModel | null> {
    const account = await prisma.account.findFirst({
      where: { accessToken },
    });
    return account
      ? ({
          ...account,
          userType: (account as any).userType,
        } as AccountModel)
      : null;
  }

  async updateAccessToken(id: string, token: string): Promise<void> {
    await prisma.account.update({
      where: { id },
      data: { accessToken: token },
    });
  }

  async list(): Promise<AccountModel[]> {
    const accounts = await prisma.account.findMany({
      orderBy: { createdAt: "desc" },
    });
    return accounts.map((account) => ({
      ...account,
      userType: (account as any).userType,
    })) as AccountModel[];
  }

  async edit(
    id: string,
    accountData: Partial<AccountModel>
  ): Promise<AccountModel | null> {
    // Validar contractId se fornecido
    if (accountData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: accountData.contractId },
      });
      if (!contract) {
        throw new Error("Invalid contractId");
      }
    }

    const result = await prisma.account.update({
      where: { id },
      data: {
        ...(accountData.name && { name: accountData.name }),
        ...(accountData.email && { email: accountData.email }),
        ...(accountData.userType && { userType: accountData.userType }),
        ...(accountData.contractId !== undefined && {
          contractId: accountData.contractId,
        }),
        ...(accountData.password && { password: accountData.password }),
        ...(accountData.root !== undefined && { root: accountData.root }),
      },
    });

    return {
      ...result,
      userType: (result as any).userType,
    } as AccountModel;
  }
}
