import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";

export interface ListConsumerUnitRepository {
  list: () => Promise<ConsumerUnitModel[]>;
}
