import { ok, serverError } from '../../helpers/http/http-helper'

import { type ListFilter } from '../../../domain/usecases/list-filter'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class ListFilterController implements Controller {
  constructor (
    private readonly listFilter: ListFilter
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { skip } = httpRequest.params
      let list

      if (skip === undefined) {
        list = await this.listFilter.list()
      }
      else {
        console.log(skip)
        list = await this.listFilter.listWithSkip(parseInt(skip))
      }

      return ok(list)
    } catch (error) {
      return serverError(error)
    }
  }
}
