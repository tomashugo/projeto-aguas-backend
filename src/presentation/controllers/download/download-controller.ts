import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import env from '../../../main/config/env'
import { download, serverError, unauthorized } from '../../helpers/http/http-helper'

import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

import fs from 'fs'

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

      var files = fs.readdirSync(`${env.fullPath}/xlsx/`)

      let file

      for (var i=0;i<files.length;i++) {
        const currentFile = files[i]
        if (currentFile && currentFile.includes(`${id}.xlsx`)) {
          file = currentFile
          break
        }
      }

      if (file == undefined) {
        throw new Error('Arquivo inexistente')
      }

      return download(`${env.fullPath}/xlsx/${file}`)
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
