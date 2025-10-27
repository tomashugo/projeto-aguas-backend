import { ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface LoadUnassignedServiceBasketRepository {
  loadOldestUnassigned(
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null>;
}
