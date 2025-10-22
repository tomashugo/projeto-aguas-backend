import { type ListConsumerUnit } from "../../../domain/usecases/list-consumer-unit";
import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type ListConsumerUnitRepository } from "../../protocols/db/consumer-unit/list-consumer-unit-repository";

export class DbListConsumerUnit implements ListConsumerUnit {
  constructor(
    private readonly listConsumerUnitRepository: ListConsumerUnitRepository
  ) {}

  async list(contractId?: string): Promise<ConsumerUnitModel[]> {
    return await this.listConsumerUnitRepository.list(contractId);
  }

  async listWithSkip(
    skip: number,
    contractId?: string
  ): Promise<ConsumerUnitModel[]> {
    const consumerUnits = await this.listConsumerUnitRepository.listWithSkip(
      skip,
      contractId
    );
    return consumerUnits;
  }

  async count(contractId?: string): Promise<number> {
    const total = await this.listConsumerUnitRepository.count(contractId);
    return total;
  }
}
