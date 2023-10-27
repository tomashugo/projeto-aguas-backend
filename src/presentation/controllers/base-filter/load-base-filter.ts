import { ok, serverError } from '../../helpers/http/http-helper'

import { type DbLoadBaseFilterById } from '../../../data/usecases/load-base-filter/db-load-base-filter-by-id'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class LoadBaseFilterController implements Controller {
  constructor (private readonly dbLoadBaseFilterById: DbLoadBaseFilterById) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      const baseFilter = await this.dbLoadBaseFilterById.load(id)

      return ok({ baseFilter })
    } catch (error) {
      return serverError(error)
    }
  }
}
