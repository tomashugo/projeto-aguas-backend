import { CreateContactTypeRepository } from "../../../../data/protocols/db/contact-type/create-contact-type-repository";
import { ListContactTypeRepository } from "../../../../data/protocols/db/contact-type/list-contact-type-repository";
import { ContactTypeModel } from "../../../../domain/models/contact-type";
import { CreateContactTypeModel } from "../../../../domain/usecases/create-contact-type";
import { prisma } from "../helpers/prisma-client";

export class ContactTypePostgresqlRepository
  implements CreateContactTypeRepository, ListContactTypeRepository
{
  list(): Promise<ContactTypeModel[]> {
    return prisma.contactType.findMany({});
  }

  async create(
    contactTypeData: CreateContactTypeModel
  ): Promise<ContactTypeModel> {
    if (
      (await prisma.contactType.findFirst({
        where: { type: contactTypeData.type },
      })) != null
    ) {
      throw new Error("Contact type already exists");
    }
    return await prisma.contactType.create({ data: contactTypeData });
  }
}
