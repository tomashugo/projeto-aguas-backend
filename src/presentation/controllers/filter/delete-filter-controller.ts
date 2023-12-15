import { badRequest, ok, serverError } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { LoadFilterById } from '../../../domain/usecases/load-filter-by-id'
import { DeleteFilterById } from '../../../domain/usecases/delete-filter-by-id'

export class DeleteFilterController implements Controller {
  constructor (
    private readonly loadFilterById: LoadFilterById,
    private readonly deleteFilterById: DeleteFilterById
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterId } = httpRequest.params
      
      console.log(filterId)

      const filter = await this.loadFilterById.load(filterId)

      console.log(filter)

      if (filter != undefined) {
        const deleted = await this.deleteFilterById.delete(filterId)
        
        if (deleted === undefined) {
          return ok({msg: 'Documento deletado com sucesso'})
        }
      } else {
        return badRequest(new Error('Id inválido'))
      }

      return ok(filter)
    } catch (error) {
      return serverError(error)
    }
  }
}
