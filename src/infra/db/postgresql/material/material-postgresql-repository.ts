import { prisma } from "../helpers/prisma-client";
import { type MaterialModel } from "../../../../domain/models/material";
import { type CreateMaterialModel } from "../../../../domain/usecases/create-material";
import { type CreateMaterialRepository } from "../../../../data/protocols/db/material/create-material-repository";
import { type ListMaterialRepository } from "../../../../data/protocols/db/material/list-material-repository";
import { type EditMaterialRepository } from "../../../../data/protocols/db/material/edit-material-repository";
import { type LoadMaterialRepository } from "../../../../data/protocols/db/material/load-material-repository";

export class MaterialPostgresqlRepository
  implements
    CreateMaterialRepository,
    ListMaterialRepository,
    EditMaterialRepository,
    LoadMaterialRepository
{
  async create(material: CreateMaterialModel): Promise<MaterialModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({
        where: { id: material.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }

    // Check if material name already exists for this contract
    if (
      (await prisma.material.findFirst({
        where: { name: material.name, contractId: material.contractId },
      })) != null
    ) {
      throw new Error("Material name already in use for this contract");
    }

    const result = await prisma.material.create({
      data: {
        name: material.name,
        contractId: material.contractId,
        description: material.description ?? null,
        unit: material.unit ?? null,
      },
    });

    return result;
  }

  async list(contractId?: string): Promise<MaterialModel[]> {
    const whereClause = contractId ? { contractId } : {};
    const result = await prisma.material.findMany({
      where: whereClause,
      include: {
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
      },
    });
    return result;
  }

  async edit(materialData: MaterialModel): Promise<MaterialModel> {
    if (!materialData.id) {
      throw new Error("Material ID is required");
    }

    // Verify if material exists and get current contractId (cannot be changed)
    const existingMaterial = await prisma.material.findUnique({
      where: { id: materialData.id },
    });
    if (!existingMaterial) {
      throw new Error("Material not found");
    }

    // Use existing material contractId to validate uniqueness (contractId cannot be changed)
    const contractId = existingMaterial.contractId;

    // Validate uniqueness of name per contract (using existing material contractId)
    const existingWithSameName = await prisma.material.findFirst({
      where: {
        name: materialData.name,
        contractId: contractId,
        NOT: { id: materialData.id },
      },
    });
    if (existingWithSameName) {
      throw new Error("Material name already in use for this contract");
    }

    // Prepare update data - contractId cannot be updated directly (it's a relation in Prisma)
    // Only name, description and unit can be updated
    const dataToUpdate: any = {
      name: materialData.name,
    };

    if (materialData.description !== undefined) {
      dataToUpdate.description = materialData.description;
    }

    if (materialData.unit !== undefined) {
      dataToUpdate.unit = materialData.unit;
    }

    try {
      const result = await prisma.material.update({
        where: { id: materialData.id },
        data: dataToUpdate,
      });

      return {
        id: result.id,
        name: result.name,
        description: result.description,
        unit: result.unit,
        contractId: result.contractId,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      console.error("Erro no Prisma ao atualizar material:", error);
      console.error("Dados sendo atualizados:", dataToUpdate);
      throw new Error(
        `Erro ao atualizar material: ${error.message || String(error)}`
      );
    }
  }

  async load(id: string): Promise<MaterialModel | null> {
    const result = await prisma.material.findUnique({
      where: { id },
    });
    return result;
  }
}

