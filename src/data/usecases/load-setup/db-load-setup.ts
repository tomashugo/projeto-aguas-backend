import { SetupModel } from '../../../domain/models/setup'
import { LoadSetup } from '../../../domain/usecases/load-setup'
import { LoadSetupRepository } from '../../protocols/db/setup/load-setup-repository'

export class DbLoadSetup implements LoadSetup {
  constructor (
    private readonly loadSetupRepository: LoadSetupRepository
  ) { }

  async load (): Promise<SetupModel[] | null> {
    return await this.loadSetupRepository.load()
  }
}
