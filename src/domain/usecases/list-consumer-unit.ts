import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface ListConsumerUnit {
  list(contractId?: string): Promise<ConsumerUnitModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<ConsumerUnitModel[]>;
  count(contractId?: string): Promise<number>;
}
