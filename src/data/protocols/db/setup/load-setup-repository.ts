import { SetupModel } from '../../../../domain/models/setup'

export interface LoadSetupRepository {
  load (): Promise<SetupModel[] | null>
}
