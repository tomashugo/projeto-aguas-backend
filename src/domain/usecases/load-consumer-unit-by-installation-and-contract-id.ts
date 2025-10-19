import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface LoadConsumerUnitByInstallationAndContractId {
  load(
    installation: string,
    contractId: string
  ): Promise<ConsumerUnitModel | null>;
}
