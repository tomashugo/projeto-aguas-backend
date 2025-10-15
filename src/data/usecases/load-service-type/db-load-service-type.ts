import { type LoadServiceType } from "../../../domain/usecases/load-service-type";
import { type ServiceTypeModel } from "../../../domain/models/service-type";
import { type LoadServiceTypeRepository } from "../../protocols/db/service-type/load-service-type-repository";

export class DbLoadServiceType implements LoadServiceType {
  constructor(
    private readonly loadServiceTypeRepository: LoadServiceTypeRepository
  ) {}

  async load(id: string): Promise<ServiceTypeModel | null> {
    return await this.loadServiceTypeRepository.load(id);
  }
}
