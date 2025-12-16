import { ok, serverError } from '../../helpers/http/http-helper'

import { type ItemCountBaseClients } from '../../../domain/usecases/item-count-base-clients'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class ItemCountBaseClientsController implements Controller {
  constructor (private readonly itemCountBaseClients: ItemCountBaseClients) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      const itemCount = await this.itemCountBaseClients.count(id)

      return ok({ itemCount })
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
