import { type LoadServiceTypeByName } from "../../../domain/usecases/load-service-type-by-name";
import { type ServiceTypeModel } from "../../../domain/models/service-type";
import { type LoadServiceTypeByNameRepository } from "../../protocols/db/service-type/load-service-type-by-name-repository";

export class DbLoadServiceTypeByName implements LoadServiceTypeByName {
  constructor(
    private readonly loadServiceTypeByNameRepository: LoadServiceTypeByNameRepository
  ) {}

  async loadByName(name: string): Promise<ServiceTypeModel | null> {
    return await this.loadServiceTypeByNameRepository.loadByName(name);
  }
}
