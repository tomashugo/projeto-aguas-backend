import { CreateContactRepository } from "../../../../data/protocols/db/contact/create-contact-repository";
import { ListContactRepository } from "../../../../data/protocols/db/contact/list-contact-repository";
import { ContactModel } from "../../../../domain/models/contact";
import { CreateContactModel } from "../../../../domain/usecases/create-contact";
import { prisma } from "../helpers/prisma-client";

export class ContactPostgresqlRepository
  implements CreateContactRepository, ListContactRepository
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

  async list(): Promise<ContactModel[]> {
    return prisma.contact.findMany({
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
}
