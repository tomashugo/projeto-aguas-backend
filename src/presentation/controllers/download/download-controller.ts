import env from '../../../main/config/env'
import { download, serverError } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class DownloadController implements Controller {
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params
      return download(`${env.fullPath}/xlsx/${id}.xlsx`)
    } catch (error) {
      return serverError(error)
    }
  }
}
