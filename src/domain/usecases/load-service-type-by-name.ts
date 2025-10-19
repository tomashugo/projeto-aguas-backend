import { type ServiceTypeModel } from "../models/service-type";

export interface LoadServiceTypeByName {
  loadByName(name: string): Promise<ServiceTypeModel | null>;
}
