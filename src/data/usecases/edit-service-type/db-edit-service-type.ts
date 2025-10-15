import { type EditServiceType } from "../../../domain/usecases/edit-service-type";
import { type ServiceTypeModel } from "../../../domain/models/service-type";
import { type EditServiceTypeRepository } from "../../protocols/db/service-type/edit-service-type-repository";

export class DbEditServiceType implements EditServiceType {
  constructor(
    private readonly editServiceTypeRepository: EditServiceTypeRepository
  ) {}

  async edit(serviceTypeData: ServiceTypeModel): Promise<ServiceTypeModel> {
    return await this.editServiceTypeRepository.edit(serviceTypeData);
  }
}
