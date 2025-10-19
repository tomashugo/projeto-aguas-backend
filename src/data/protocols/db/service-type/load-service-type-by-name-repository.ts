import { type ServiceTypeModel } from "../../../../domain/models/service-type";

export interface LoadServiceTypeByNameRepository {
  loadByNameAndContractId(
    name: string,
    contractId: string
  ): Promise<ServiceTypeModel | null>;
}
