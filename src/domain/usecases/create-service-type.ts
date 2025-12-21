import { type ServiceTypeModel } from "../models/service-type";

export interface CreateServiceTypeModel {
  name: string;
  estimatedTimeMin?: number | null;
  estimatedCost?: number | null;
  estimatedMaterial?: string | null;
  estimatedReturnSuccess?: number | null;
  estimatedReturnFailure?: number | null;
  priority?: number;
  contractId: string;
  skillId?: string | null;
}

export interface CreateServiceType {
  create(serviceType: CreateServiceTypeModel): Promise<ServiceTypeModel>;
}
