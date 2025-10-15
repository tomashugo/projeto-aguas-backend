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
}
