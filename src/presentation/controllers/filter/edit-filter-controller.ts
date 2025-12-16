import { ok, serverError } from '../../helpers/http/http-helper'

import { type EditFilter } from '../../../domain/usecases/edit-filter'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class EditFilterController implements Controller {
  constructor (
    private readonly editFilter: EditFilter
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const filter = await this.editFilter.edit(httpRequest.body)
      return ok(filter)
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
