import { OrderModel } from "./order";

export interface ServiceBasketModel {
  id: string;
  plannedDate: Date;
  accountId: string | null;
  contractId: string;
  orders: OrderModel[];
  createdAt: Date;
  updatedAt: Date;
}
