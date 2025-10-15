import { ContractModel } from "./contract";
import { ServiceTypeModel } from "./service-type";
import { StatusModel } from "./status";

export interface OrderModel {
  id: string;
  number: string;
  openedAt: Date | null;
  openedHour: Date | null;
  closedAt: Date | null;
  closedHour: Date | null;
  origin: string | null;
  note: string | null;
  attachments: string[];
  contractId: string;
  contract: ContractModel;
  consumerUnitId: string | null;
  serviceTypeId: string | null;
  serviceType: ServiceTypeModel;
  statusId: string | null;
  status: StatusModel;
  createdAt: Date;
  updatedAt: Date;
}
