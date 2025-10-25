import { type ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface ListServiceBasketRepository {
  list(contractId?: string): Promise<ServiceBasketModel[]>;
}

