import { ConfigModel } from '../../../domain/models/config'
import { LoadConfig } from '../../../domain/usecases/load-config'
import { LoadConfigRepository } from '../../protocols/db/config/config'

export class DbLoadConfig implements LoadConfig {
  constructor (
    private readonly loadConfigRepository: LoadConfigRepository
  ) { }

  async load (configName: string): Promise<ConfigModel[] | null> {
    return await this.loadConfigRepository.load(configName)
  }
}
