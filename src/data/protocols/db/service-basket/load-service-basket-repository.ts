import { type ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface LoadServiceBasketRepository {
  loadById: (id: string) => Promise<ServiceBasketModel | null>;
}
