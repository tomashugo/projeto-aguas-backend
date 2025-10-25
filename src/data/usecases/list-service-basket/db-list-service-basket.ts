import { type ListServiceBasket } from "../../../domain/usecases/list-service-basket";
import { type ServiceBasketModel } from "../../../domain/models/service-basket";
import { type ListServiceBasketRepository } from "../../protocols/db/service-basket/list-service-basket-repository";

export class DbListServiceBasket implements ListServiceBasket {
  constructor(
    private readonly listServiceBasketRepository: ListServiceBasketRepository
  ) {}

  async list(contractId?: string): Promise<ServiceBasketModel[]> {
    return await this.listServiceBasketRepository.list(contractId);
  }
}

