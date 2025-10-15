import { type ServiceTypeModel } from "../../../../domain/models/service-type";

export interface ListServiceTypeRepository {
  list: () => Promise<ServiceTypeModel[]>;
}
