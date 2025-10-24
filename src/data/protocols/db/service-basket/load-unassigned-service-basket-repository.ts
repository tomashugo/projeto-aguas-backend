import { ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface LoadUnassignedServiceBasketRepository {
  loadOldestUnassigned(): Promise<ServiceBasketModel | null>;
}
