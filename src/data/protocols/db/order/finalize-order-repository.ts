import { type FinalizeOrderModel } from "../../../../domain/usecases/finalize-order";

export interface FinalizeOrderRepository {
  finalize: (orderData: FinalizeOrderModel) => Promise<FinalizeOrderModel>;
}
