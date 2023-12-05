import { ConfigModel } from '../../../../domain/models/config'

export interface LoadConfigRepository {
  load (configName: string): Promise<ConfigModel[] | null>
}
