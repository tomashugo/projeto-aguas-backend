import { ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface LoadServiceBasketByAccountAndDateRepository {
  load(
    accountId: string,
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null>;
}
