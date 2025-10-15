import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface EditConsumerUnit {
  edit(consumerUnitData: ConsumerUnitModel): Promise<ConsumerUnitModel>;
}
