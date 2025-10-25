import { type ServiceBasketModel } from "../models/service-basket";

export interface LoadServiceBasket {
  load: (id: string) => Promise<ServiceBasketModel | null>;
}
