import { type OrderModel } from "../../../../domain/models/order";
import { type NiOrderModel } from "../../../../domain/usecases/ni-order";

export interface NiOrderRepository {
  niOrder(orderData: NiOrderModel): Promise<OrderModel>;
}
