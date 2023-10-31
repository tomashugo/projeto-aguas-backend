import { download, serverError } from '../../helpers/http/http-helper'

import { type LoadFilterById } from '../../../domain/usecases/load-filter-by-id'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class DownloadController implements Controller {
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      console.log(id)
      return download(`/home/tomas/dev/projeto-aguas-backend/xlsx/${id}.xlsx`)
    } catch (error) {
      return serverError(error)
    }
  }
}
