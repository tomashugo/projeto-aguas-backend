import { type ServiceTypeModel } from "../../../../domain/models/service-type";

export interface EditServiceTypeRepository {
  edit: (data: ServiceTypeModel) => Promise<ServiceTypeModel>;
}
