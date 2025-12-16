import { ok, serverError } from '../../helpers/http/http-helper'

import { type ListUploadedFile } from '../../../domain/usecases/list-upload'
import { MongoHelper } from '../../../infra/db/mongodb/helpers/mongo-helper'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class ListValidUploadsController implements Controller {
  constructor (
    private readonly listUploadedFile: ListUploadedFile
  ) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      let uploads = await this.listUploadedFile.listValid()
      uploads = uploads.map((item) => MongoHelper.map(item))

      return ok({ uploads })
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
