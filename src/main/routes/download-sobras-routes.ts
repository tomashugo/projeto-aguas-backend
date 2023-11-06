import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeDownloadSobrasController } from '../factories/download/download-sobras-factory'

import { type Router } from 'express'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/download-sobras/:id/:accessToken', adaptRoute(makeDownloadSobrasController()))
}
