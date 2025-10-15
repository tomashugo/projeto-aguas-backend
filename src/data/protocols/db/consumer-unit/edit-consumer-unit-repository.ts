import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";

export interface EditConsumerUnitRepository {
  edit: (data: ConsumerUnitModel) => Promise<ConsumerUnitModel>;
}
