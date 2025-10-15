import {
  type CreateServiceType,
  type CreateServiceTypeModel,
} from "../../../domain/usecases/create-service-type";
import { type ServiceTypeModel } from "../../../domain/models/service-type";
import { type CreateServiceTypeRepository } from "../../protocols/db/service-type/create-service-type-repository";

export class DbCreateServiceType implements CreateServiceType {
  constructor(
    private readonly createServiceTypeRepository: CreateServiceTypeRepository
  ) {}

  async create(serviceType: CreateServiceTypeModel): Promise<ServiceTypeModel> {
    return await this.createServiceTypeRepository.create(serviceType);
  }
}
