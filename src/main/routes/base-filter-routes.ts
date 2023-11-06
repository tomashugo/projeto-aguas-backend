import { adaptRoute } from '../adapters/express/express-route-adapter'

import { type Router } from 'express'
import { makeLoadBaseFilterController } from '../factories/base-filter/load-base-filter-factory'
import { auth } from '../middlewares'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/load-base-filter/:id', auth, adaptRoute(makeLoadBaseFilterController()))
}
