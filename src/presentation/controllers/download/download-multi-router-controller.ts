import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import env from '../../../main/config/env'
import { badRequest, download, serverError, unauthorized } from '../../helpers/http/http-helper'

import fs from 'fs'


import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class DownloadMultiRouterController implements Controller {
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

      if (fs.existsSync(`${env.fullPath}/multi-routes/${id}.xlsx`)) {
        return download(`${env.fullPath}/multi-routes/${id}.xlsx`)
      }
      else {
        return badRequest(new Error('Id de arquivo inválido'))
      }

    } catch (error) {
      return serverError(error as Error)
    }
  }
}
