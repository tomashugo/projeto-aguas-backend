import { ContractModel } from "./contract";
import { ServiceTypeModel } from "./service-type";
import { StatusModel } from "./status";
import { ConsumerUnitModel } from "./consumer-unit";

export interface OrderModel {
  id: string;
  number: string;
  origin: string | null;
  note: string | null;
  attachments: string[];
  closedAt: Date | null;
  workDone: string | null;
  materials: string | null;
  timeSpent: number | null;
  contractId: string;
  contract: ContractModel;
  consumerUnitId: string | null;
  consumerUnit: ConsumerUnitModel;
  serviceTypeId: string | null;
  serviceType: ServiceTypeModel;
  statusId: string | null;
  status: StatusModel;
  createdAt: Date;
  updatedAt: Date;
}
