import { ok, serverError } from '../../helpers/http/http-helper'

import { type DbItemCountBaseClients } from '../../../data/usecases/item-count-base-client/db-item-count-base-client'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class ItemCountBaseClientsController implements Controller {
  constructor (private readonly dbItemCountBaseClient: DbItemCountBaseClients) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      const itemCount = await this.dbItemCountBaseClient.count(id)

      return ok({ itemCount })
    } catch (error) {
      return serverError(error)
    }
  }
}
