import { CreateContactRepository } from "../../../../data/protocols/db/contact/create-contact-repository";
import { ListContactRepository } from "../../../../data/protocols/db/contact/list-contact-repository";
import { LoadContactRepository } from "../../../../data/protocols/db/contact/load-contact-repository";
import { EditContactRepository } from "../../../../data/protocols/db/contact/edit-contact-repository";
import { ContactModel } from "../../../../domain/models/contact";
import { CreateContactModel } from "../../../../domain/usecases/create-contact";
import { prisma } from "../helpers/prisma-client";

export class ContactPostgresqlRepository
  implements
    CreateContactRepository,
    ListContactRepository,
    LoadContactRepository,
    EditContactRepository
{
  async create(contactData: CreateContactModel): Promise<ContactModel> {
    if (
      (await prisma.contract.findFirst({
        where: { id: contactData.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }
    if (
      (await prisma.contactType.findFirst({
        where: { id: contactData.typeId },
      })) == null
    ) {
      throw new Error("Invalid typeId");
    }
    return await prisma.contact.create({ data: contactData });
  }

  async list(contractId?: string): Promise<ContactModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return prisma.contact.findMany({
      where: whereClause,
      include: {
        type: {
          select: { type: true },
        },
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }

  async load(id: string): Promise<ContactModel | null> {
    return await prisma.contact.findUnique({
      where: { id },
      include: {
        type: {
          select: { type: true },
        },
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }

  async edit(contactData: ContactModel): Promise<ContactModel> {
    if (!contactData.id) {
      throw new Error("Contact ID is required for editing");
    }

    // Check if contract exists if contractId is provided
    if (contactData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: contactData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    // Check if contact type exists if typeId is provided
    if (contactData.typeId) {
      const contactType = await prisma.contactType.findUnique({
        where: { id: contactData.typeId },
      });
      if (!contactType) {
        throw new Error("Contact type not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = contactData;
    // Filter out null values to avoid Prisma type issues
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.contact.update({
      where: { id },
      data: filteredData,
    });
  }
}
