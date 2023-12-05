import { ConfigModel } from '../models/config'

export interface LoadConfig {
  load (configName: string): Promise<ConfigModel[] | null>
}
