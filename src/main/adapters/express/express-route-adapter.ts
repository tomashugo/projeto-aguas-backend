import { type Request, type Response } from 'express'
import { type Controller, type HttpRequest, type HttpResponse } from '../../../presentation/protocols'
import path from 'path'
import mime from 'mime-types'
import fs from 'fs'

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? 'uploads')

export const adaptRoute = (controller: Controller) => {
  return async (req: Request, res: Response): Promise<void> => {
    const httpRequest: HttpRequest = {
      file: req.file,
      body: req.body,
      params: req.params
    }

    const httpResponse: HttpResponse = await controller.handle(httpRequest)

    if (httpResponse.file !== undefined) {
      const safeName = path.basename(httpResponse.file)
      const filePath = path.resolve(UPLOAD_DIR,safeName)
      //const file = httpResponse.file

      // Evita path traversal e acessos fora de UPLOAD_DIR
      if (!filePath.startsWith(UPLOAD_DIR + path.sep) && filePath !== UPLOAD_DIR) {
        res.status(400).json({ error: 'Caminho de arquivo inválido' })
        return
      }

      try {
        await fs.promises.access(filePath, fs.constants.R_OK)
      } catch {
        res.status(404).json({ error: 'Arquivo não encontrado' })
        return
      }

      const mimetype = mime.getType(filePath) ?? 'application/octet-stream'

      //var mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(safeName)}`)
      res.setHeader('Content-Type', mimetype)

      //var filestream = fs.createReadStream(file)
      //filestream.pipe(res)

      const filestream = fs.createReadStream(filePath)
      filestream.on('error', () => {
        if (!res.headersSent) res.status(500).json({ error: 'Falha ao ler o arquivo' })
      })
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
