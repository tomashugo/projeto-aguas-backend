import { type LoadConsumerUnit } from "../../../domain/usecases/load-consumer-unit";
import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type LoadConsumerUnitRepository } from "../../protocols/db/consumer-unit/load-consumer-unit-repository";

export class DbLoadConsumerUnit implements LoadConsumerUnit {
  constructor(
    private readonly loadConsumerUnitRepository: LoadConsumerUnitRepository
  ) {}

  async load(id: string): Promise<ConsumerUnitModel | null> {
    return await this.loadConsumerUnitRepository.load(id);
  }
}
