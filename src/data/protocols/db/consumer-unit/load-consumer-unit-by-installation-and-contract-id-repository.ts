import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";

export interface LoadConsumerUnitByInstallationAndContractIdRepository {
  loadByInstallationAndContractId(
    installation: string,
    contractId: string
  ): Promise<ConsumerUnitModel | null>;
}
