import { type ServiceTypeModel } from "../models/service-type";

export interface LoadServiceTypeByName {
  loadByNameAndContractId(
    name: string,
    contractId: string
  ): Promise<ServiceTypeModel | null>;
}
