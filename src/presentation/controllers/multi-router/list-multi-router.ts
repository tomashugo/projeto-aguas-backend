import { ok, serverError } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { ListMultiRouter } from '../../../domain/usecases/list-multi-router'

export class ListMultiRouterController implements Controller {
  constructor (
    private readonly listMultiRouter: ListMultiRouter,
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {      
      const list = await this.listMultiRouter.list()
      return ok(list)
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
