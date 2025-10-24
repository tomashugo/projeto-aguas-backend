import { type LoadBdi } from "../../../domain/usecases/load-bdi";
import { type OrderModel } from "../../../domain/models/order";
import { type ListOrderByStatusRepository } from "../../protocols/db/order/list-order-by-status-repository";

export class DbLoadBdi implements LoadBdi {
  constructor(
    private readonly listOrderByStatusRepository: ListOrderByStatusRepository
  ) {}

  async load(contractId: string): Promise<OrderModel[]> {
    return await this.listOrderByStatusRepository.listByStatusName(
      "Aberto",
      contractId,
      12
    );
  }
}
