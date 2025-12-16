import { ok, serverError } from '../../helpers/http/http-helper'

import { type LoadFilterById } from '../../../domain/usecases/load-filter-by-id'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class LoadFilterByIdController implements Controller {
  constructor (
    private readonly loadFilterById: LoadFilterById
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      const filter = await this.loadFilterById.load(id)
      return ok(filter)
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
