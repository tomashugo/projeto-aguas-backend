import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface ListConsumerUnit {
  list(): Promise<ConsumerUnitModel[]>;
  listWithSkip(skip: number): Promise<ConsumerUnitModel[]>;
  count(): Promise<number>;
}
