import { type ListServiceType } from "../../../domain/usecases/list-service-type";
import { type ServiceTypeModel } from "../../../domain/models/service-type";
import { type ListServiceTypeRepository } from "../../protocols/db/service-type/list-service-type-repository";

export class DbListServiceType implements ListServiceType {
  constructor(
    private readonly listServiceTypeRepository: ListServiceTypeRepository
  ) {}

  async list(): Promise<ServiceTypeModel[]> {
    return await this.listServiceTypeRepository.list();
  }
}
