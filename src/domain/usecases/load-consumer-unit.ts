import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface LoadConsumerUnit {
  load(id: string): Promise<ConsumerUnitModel | null>;
}
