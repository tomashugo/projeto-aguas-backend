import { type Router } from 'express'

import { adaptRoute } from '../adapters/express/express-route-adapter'
import { auth } from '../middlewares'

import { makeLoadConfigByNameController } from '../factories/config/load-config-by-name'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/load-config/:configName', auth, adaptRoute(makeLoadConfigByNameController()))
}
