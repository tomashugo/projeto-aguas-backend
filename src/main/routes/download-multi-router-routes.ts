import { adaptRoute } from '../adapters/express/express-route-adapter'

import { type Router } from 'express'
import { makeDownloadMultiRouterController } from '../factories/download/download-multi-router-factory'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/download-multi-router/:id/:accessToken', adaptRoute(makeDownloadMultiRouterController()))
}
