import {
  type CreateConsumerUnit,
  type CreateConsumerUnitModel,
} from "../../../domain/usecases/create-consumer-unit";
import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type CreateConsumerUnitRepository } from "../../protocols/db/consumer-unit/create-consumer-unit-repository";

export class DbCreateConsumerUnit implements CreateConsumerUnit {
  constructor(
    private readonly createConsumerUnitRepository: CreateConsumerUnitRepository
  ) {}

  async create(
    consumerUnit: CreateConsumerUnitModel
  ): Promise<ConsumerUnitModel> {
    return await this.createConsumerUnitRepository.create(consumerUnit);
  }
}
