import { type ConsumerUnitModel } from "../../../domain/models/consumer-unit";
import { type LoadConsumerUnitByInstallationAndContractId } from "../../../domain/usecases/load-consumer-unit-by-installation-and-contract-id";
import { type LoadConsumerUnitByInstallationAndContractIdRepository } from "../../protocols/db/consumer-unit/load-consumer-unit-by-installation-and-contract-id-repository";

export class DbLoadConsumerUnitByInstallationAndContractId
  implements LoadConsumerUnitByInstallationAndContractId
{
  constructor(
    private readonly loadConsumerUnitByInstallationAndContractIdRepository: LoadConsumerUnitByInstallationAndContractIdRepository
  ) {}

  async load(
    installation: string,
    contractId: string
  ): Promise<ConsumerUnitModel | null> {
    return await this.loadConsumerUnitByInstallationAndContractIdRepository.loadByInstallationAndContractId(
      installation,
      contractId
    );
  }
}
