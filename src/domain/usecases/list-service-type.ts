import { type ServiceTypeModel } from "../models/service-type";

export interface ListServiceType {
  list(contractId?: string): Promise<ServiceTypeModel[]>;
}
