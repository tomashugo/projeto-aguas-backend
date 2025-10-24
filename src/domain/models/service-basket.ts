import { OrderModel } from "./order";

export interface ServiceBasketModel {
  id: string;
  plannedDate: Date;
  accountId: string;
  contractId: string;
  orders: OrderModel[];
  createdAt: Date;
  updatedAt: Date;
}
