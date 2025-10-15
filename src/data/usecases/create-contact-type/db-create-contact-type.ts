import { ContactTypeModel } from "../../../domain/models/contact-type";
import {
  CreateContactType,
  CreateContactTypeModel,
} from "../../../domain/usecases/create-contact-type";
import { CreateContactTypeRepository } from "../../protocols/db/contact-type/create-contact-type-repository";
import { z } from "zod";

export class DbCreateContactType implements CreateContactType {
  constructor(
    private readonly createContactTypeRepository: CreateContactTypeRepository
  ) {}

  async create(
    contactTypeData: CreateContactTypeModel
  ): Promise<ContactTypeModel> {
    const CreateContactTypeSchema = z.object({
      type: z.string(),
    });

    try {
      CreateContactTypeSchema.parse(contactTypeData);
    } catch (err) {
      throw new Error("Invalid contact type data");
    }

    const contactType = await this.createContactTypeRepository.create(
      Object.assign({}, contactTypeData)
    );
    return contactType;
  }
}
