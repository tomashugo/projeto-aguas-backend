import { type ServiceTypeModel } from "../../../../domain/models/service-type";
import { type CreateServiceTypeModel } from "../../../../domain/usecases/create-service-type";

export interface CreateServiceTypeRepository {
  create: (data: CreateServiceTypeModel) => Promise<ServiceTypeModel>;
}
