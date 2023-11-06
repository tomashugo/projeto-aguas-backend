import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import { ok, serverError, unauthorized } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class LoadAccountByAccessTokenController implements Controller {
  constructor (
    private readonly loadAccountByAccessToken: LoadAccountByAccessToken
  ) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accessToken } = httpRequest.body
      const user = await this.loadAccountByAccessToken.loadByAccessToken(accessToken)
      if (user === null) {
        return unauthorized()
      }
      const { password, ...returnData } = user
      return ok(returnData)
    } catch (error) {
      return serverError(error)
    }
  }
}
