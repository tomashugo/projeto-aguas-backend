import { CreateContractRepository } from "../../../../data/protocols/db/contract/create-contract-repository";
import { EditContractRepository } from "../../../../data/protocols/db/contract/edit-contract-repository";
import { LoadContractRepository } from "../../../../data/protocols/db/contract/load-contract-repository";
import { ContractModel } from "../../../../domain/models/contract";
import { CreateContractModel } from "../../../../domain/usecases/create-contract";
import { prisma } from "../helpers/prisma-client";
import { randomInt } from "crypto";

function secureRandom11Digits(): string {
  const randomPart = randomInt(0, 1_0000_0000).toString().padStart(8, "0");
  return `100${randomPart}`;
}

export class ContractPostgresqlRepository
  implements
    CreateContractRepository,
    EditContractRepository,
    LoadContractRepository
{
  async create(contractData: CreateContractModel): Promise<ContractModel> {
    contractData.number = secureRandom11Digits();

    while (
      (await prisma.contract.findUnique({
        where: { number: contractData.number },
      })) != null
    ) {
      contractData.number = secureRandom11Digits();
    }

    if (
      (await prisma.plan.findUnique({ where: { id: contractData.planId } })) ==
      null
    ) {
      throw new Error("Plan not found");
    }
    return await prisma.contract.create({ data: contractData });
  }

  async list(): Promise<ContractModel[]> {
    return prisma.contract.findMany({
      include: {
        plan: {
          select: {
            name: true,
          },
        },
        bases: true,
      },
    });
  }

  async edit(contractData: ContractModel): Promise<ContractModel> {
    if (!contractData.id) {
      throw new Error("Contract ID is required for editing");
    }

    // Check if plan exists if planId is provided
    if (contractData.planId) {
      const plan = await prisma.plan.findUnique({
        where: { id: contractData.planId },
      });
      if (!plan) {
        throw new Error("Plan not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = contractData;
    // Filter out null values to avoid Prisma type issues
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.contract.update({
      where: { id },
      data: filteredData,
    });
  }

  async load(id: string): Promise<ContractModel | null> {
    return await prisma.contract.findUnique({
      where: { id },
      include: {
        plan: {
          select: {
            name: true,
          },
        },
        bases: true,
      },
    });
  }
}
