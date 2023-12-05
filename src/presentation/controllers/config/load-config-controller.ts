import { ok, serverError } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { LoadConfig } from '../../../domain/usecases/load-config'

export class LoadConfigController implements Controller {
  constructor (
    private readonly loadConfig: LoadConfig
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { configName } = httpRequest.params
      const filter = await this.loadConfig.load(configName)
      return ok(filter)
    } catch (error) {
      return serverError(error)
    }
  }
}
