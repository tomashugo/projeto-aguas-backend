import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeItemCounteBaseClientsController } from '../factories/base-clients/item-count-factory'

import { type Router } from 'express'
import { auth } from '../middlewares'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/item-count-base-clients/:id', auth, adaptRoute(makeItemCounteBaseClientsController()))
}
