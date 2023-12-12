import { SetupModel } from '../models/setup'

export interface LoadSetup {
  load (): Promise<SetupModel[] | null>
}
