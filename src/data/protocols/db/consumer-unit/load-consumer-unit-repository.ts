import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";

export interface LoadConsumerUnitRepository {
  load: (id: string) => Promise<ConsumerUnitModel | null>;
}
