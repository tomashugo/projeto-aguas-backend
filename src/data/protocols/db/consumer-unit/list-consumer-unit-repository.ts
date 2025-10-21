import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";

export interface ListConsumerUnitRepository {
  list: (contractId?: string) => Promise<ConsumerUnitModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<ConsumerUnitModel[]>;
  count(contractId?: string): Promise<number>;
}
