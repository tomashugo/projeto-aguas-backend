import { type ListConsumerUnit } from "../../../domain/usecases/list-consumer-unit";
import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type ListConsumerUnitRepository } from "../../protocols/db/consumer-unit/list-consumer-unit-repository";

export class DbListConsumerUnit implements ListConsumerUnit {
  constructor(
    private readonly listConsumerUnitRepository: ListConsumerUnitRepository
  ) {}

  async list(): Promise<ConsumerUnitModel[]> {
    return await this.listConsumerUnitRepository.list();
  }

  async listWithSkip(skip: number): Promise<ConsumerUnitModel[]> {
    const consumerUnits = await this.listConsumerUnitRepository.listWithSkip(
      skip
    );
    return consumerUnits;
  }

  async count(): Promise<number> {
    const total = await this.listConsumerUnitRepository.count();
    return total;
  }
}
