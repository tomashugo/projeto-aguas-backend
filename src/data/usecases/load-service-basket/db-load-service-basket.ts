import { type LoadServiceBasket } from "../../../domain/usecases/load-service-basket";
import { type ServiceBasketModel } from "../../../domain/models/service-basket";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";

export class DbLoadServiceBasket implements LoadServiceBasket {
  constructor(
    private readonly serviceBasketRepository: ServiceBasketPostgresqlRepository
  ) {}

  async load(id: string): Promise<ServiceBasketModel | null> {
    return await this.serviceBasketRepository.loadById(id);
  }
}
