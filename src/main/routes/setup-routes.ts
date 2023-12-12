import { type Router } from 'express'

import { adaptRoute } from '../adapters/express/express-route-adapter'
import { auth } from '../middlewares'

import { makeLoadSetupController } from '../factories/setup/load-setup'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/load-setup', auth, adaptRoute(makeLoadSetupController()))
}
