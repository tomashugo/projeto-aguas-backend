import { type LoadMaterialOrder } from "../../../domain/usecases/load-material-order";
import { type MaterialOrderModel } from "../../../domain/models/material-order";
import { type LoadMaterialOrderRepository } from "../../protocols/db/material-order/load-material-order-repository";

export class DbLoadMaterialOrder implements LoadMaterialOrder {
  constructor(
    private readonly loadMaterialOrderRepository: LoadMaterialOrderRepository
  ) {}

  async load(id: string): Promise<MaterialOrderModel | null> {
    return await this.loadMaterialOrderRepository.load(id);
  }
}







