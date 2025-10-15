import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";
import { type CreateConsumerUnitModel } from "../../../../domain/usecases/create-consumer-unit";

export interface CreateConsumerUnitRepository {
  create: (data: CreateConsumerUnitModel) => Promise<ConsumerUnitModel>;
}
