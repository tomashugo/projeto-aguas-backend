import { type ServiceTypeModel } from "../models/service-type";

export interface LoadServiceType {
  load(id: string): Promise<ServiceTypeModel | null>;
}
