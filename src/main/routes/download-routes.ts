import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeDownloadController } from '../factories/download/download-factory'

import { type Router } from 'express'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/download/:id/:accessToken', adaptRoute(makeDownloadController()))
}
