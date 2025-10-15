import { type ServiceTypeModel } from "../../../../domain/models/service-type";

export interface LoadServiceTypeRepository {
  load: (id: string) => Promise<ServiceTypeModel | null>;
}
