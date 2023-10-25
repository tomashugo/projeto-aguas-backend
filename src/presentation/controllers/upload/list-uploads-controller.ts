import { ok, serverError } from '../../helpers/http/http-helper'

import { type ListUploadedFile } from '../../../domain/usecases/list-upload'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class ListUploadsController implements Controller {
  constructor (
    private readonly listUploadedFile: ListUploadedFile
  ) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const uploads = await this.listUploadedFile.list()

      return ok({ uploads })
    } catch (error) {
      return serverError(error)
    }
  }
}
