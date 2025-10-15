import { type ServiceTypeModel } from "../models/service-type";

export interface EditServiceType {
  edit(serviceTypeData: ServiceTypeModel): Promise<ServiceTypeModel>;
}
