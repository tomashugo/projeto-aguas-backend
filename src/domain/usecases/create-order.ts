import { type OrderModel } from "../models/order";

export interface CreateOrderModel {
  number: string;
  origin?: string | null;
  note?: string | null;
  attachments?: string[];
  closedAt?: Date | null;
  workDone?: string | null;
  materials?: string | null;
  timeSpent?: number | null;
  contractId: string;
  consumerUnitId?: string | null;
  serviceTypeId?: string | null;
  statusId?: string | null;
}

export interface CreateOrder {
  create(order: CreateOrderModel): Promise<OrderModel>;
}
