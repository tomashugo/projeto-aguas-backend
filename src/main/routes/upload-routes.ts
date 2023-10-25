import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeUploadController } from '../factories/upload/upload-factory'

import { upload } from '../middlewares/upload-middleware'

import { type Router } from 'express'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/upload', upload.single('file'), adaptRoute(makeUploadController()))
}
