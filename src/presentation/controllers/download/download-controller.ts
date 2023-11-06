import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import env from '../../../main/config/env'
import { download, serverError, unauthorized } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class DownloadController implements Controller {
  constructor (
    private readonly loadAccountByAccessToken: LoadAccountByAccessToken
  ) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, accessToken } = httpRequest.params
      const user = await this.loadAccountByAccessToken.loadByAccessToken(accessToken)
      if (user === null) {
        return unauthorized()
      }
      return download(`${env.fullPath}/xlsx/${id}.xlsx`)
    } catch (error) {
      return serverError(error)
    }
  }
}
