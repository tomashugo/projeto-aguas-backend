import { DeleteFilterById } from '../../../domain/usecases/delete-filter-by-id'
import { DeleteFilterByIdRepository } from '../../protocols/db/filter/delete-filter-by-id-repository'

export class DbDeleteFilterById implements DeleteFilterById {
  constructor (
    private readonly deleteFilterByIdRepository: DeleteFilterByIdRepository
  ) { }

  async delete (id: string): Promise<void> {
    await this.deleteFilterByIdRepository.delete(id)
  }
}
