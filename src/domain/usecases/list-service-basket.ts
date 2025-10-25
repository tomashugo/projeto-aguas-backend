import { type ServiceBasketModel } from "../models/service-basket";

export interface ListServiceBasket {
  list(contractId?: string): Promise<ServiceBasketModel[]>;
}

