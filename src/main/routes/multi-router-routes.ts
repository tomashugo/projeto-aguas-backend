import { adaptRoute } from '../adapters/express/express-route-adapter'

import { type Router } from 'express'
import { auth } from '../middlewares'
import { makeListMultiRouterController } from '../factories/multi-router/list-multi-router-factory'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/list-multi-router', auth, adaptRoute(makeListMultiRouterController()))
}