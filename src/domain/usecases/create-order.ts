import { type OrderModel } from "../models/order";

export interface CreateOrderModel {
  number: string;
  openedAt?: Date | null;
  openedHour?: Date | null;
  closedAt?: Date | null;
  closedHour?: Date | null;
  origin?: string | null;
  note?: string | null;
  attachments?: string[];
  contractId: string;
  consumerUnitId?: string | null;
  serviceTypeId?: string | null;
  statusId?: string | null;
}

export interface CreateOrder {
  create(order: CreateOrderModel): Promise<OrderModel>;
}
