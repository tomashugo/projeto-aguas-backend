import { type Request, type Response } from 'express'
import { type Controller, type HttpRequest, type HttpResponse } from '../../../presentation/protocols'
import path from 'path'
import mime from 'mime'
import fs from 'fs'

export const adaptRoute = (controller: Controller) => {
  return async (req: Request, res: Response): Promise<void> => {
    const httpRequest: HttpRequest = {
      file: req.file,
      body: req.body,
      params: req.params
    }

    const httpResponse: HttpResponse = await controller.handle(httpRequest)

    if (httpResponse.file !== undefined) {
      const file = httpResponse.file

      var filename = path.basename(file)
      var mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

      res.setHeader('Content-disposition', 'attachment; filename=' + filename)
      res.setHeader('Content-type', mimetype)

      var filestream = fs.createReadStream(file)
      filestream.pipe(res)
      return
    }

    if (httpResponse.statusCode === 200) {
      res.status(httpResponse.statusCode).json(httpResponse.body)
    } else {
      res.status(httpResponse.statusCode).json({
        error: httpResponse.body.message
      })
    }
  }
}
