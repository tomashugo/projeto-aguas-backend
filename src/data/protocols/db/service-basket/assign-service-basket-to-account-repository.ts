import { ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface AssignServiceBasketToAccountRepository {
  assignToAccount(
    serviceBasketId: string,
    accountId: string
  ): Promise<ServiceBasketModel>;
}
