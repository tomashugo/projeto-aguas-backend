import { type LoadBaseFilterById } from '../../../domain/usecases/load-base-filter-by-id'
import { ok, serverError } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class LoadBaseFilterController implements Controller {
  constructor (private readonly loadBaseFilterById: LoadBaseFilterById) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      const baseFilter = await this.loadBaseFilterById.load(id)

      return ok({ baseFilter })
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
