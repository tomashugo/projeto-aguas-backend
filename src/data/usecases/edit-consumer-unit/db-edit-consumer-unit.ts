import { type EditConsumerUnit } from "../../../domain/usecases/edit-consumer-unit";
import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type EditConsumerUnitRepository } from "../../protocols/db/consumer-unit/edit-consumer-unit-repository";

export class DbEditConsumerUnit implements EditConsumerUnit {
  constructor(
    private readonly editConsumerUnitRepository: EditConsumerUnitRepository
  ) {}

  async edit(consumerUnitData: ConsumerUnitModel): Promise<ConsumerUnitModel> {
    return await this.editConsumerUnitRepository.edit(consumerUnitData);
  }
}
