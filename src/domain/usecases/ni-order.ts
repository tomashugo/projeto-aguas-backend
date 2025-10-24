import { type OrderModel } from "../models/order";

export interface NiOrderModel {
  id: string;
  contractId: string;
  note?: string | null;
}

export interface NiOrder {
  finalize(orderData: NiOrderModel): Promise<OrderModel>;
}
