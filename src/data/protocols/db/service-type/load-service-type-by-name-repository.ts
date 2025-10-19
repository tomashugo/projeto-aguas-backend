import { type ServiceTypeModel } from "../../../../domain/models/service-type";

export interface LoadServiceTypeByNameRepository {
  loadByName(name: string): Promise<ServiceTypeModel | null>;
}
