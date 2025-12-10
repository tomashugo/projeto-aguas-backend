import {
  type CreateMaterialOrder,
  type CreateMaterialOrderModel,
} from "../../../domain/usecases/create-material-order";
import { type MaterialOrderModel } from "../../../domain/models/material-order";
import { type CreateMaterialOrderRepository } from "../../protocols/db/material-order/create-material-order-repository";

export class DbCreateMaterialOrder implements CreateMaterialOrder {
  constructor(
    private readonly createMaterialOrderRepository: CreateMaterialOrderRepository
  ) {}

  async create(
    materialOrder: CreateMaterialOrderModel
  ): Promise<MaterialOrderModel> {
    return await this.createMaterialOrderRepository.create(materialOrder);
  }
}







