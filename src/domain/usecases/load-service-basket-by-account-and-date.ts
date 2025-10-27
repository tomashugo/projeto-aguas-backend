import { ServiceBasketModel } from "../models/service-basket";

export interface LoadServiceBasketByAccountAndDate {
  load(
    accountId: string,
    date: Date,
    carPlate: string
  ): Promise<ServiceBasketModel | null>;
}
