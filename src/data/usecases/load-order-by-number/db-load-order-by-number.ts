import { type LoadOrderByNumber } from "../../../domain/usecases/load-order-by-number";
import { type OrderModel } from "../../../domain/models/order";
import { type LoadOrderByNumberRepository } from "../../protocols/db/order/load-order-by-number-repository";

export class DbLoadOrderByNumber implements LoadOrderByNumber {
  constructor(
    private readonly loadOrderByNumberRepository: LoadOrderByNumberRepository
  ) {}

  async loadByNumberAndContractId(number: string, contractId: string): Promise<OrderModel | null> {
    return await this.loadOrderByNumberRepository.loadByNumberAndContractId(number, contractId);
  }
}
