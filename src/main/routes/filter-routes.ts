import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeFilterController } from '../factories/filter/filter-factory'

import { type Router } from 'express'
import { makeListFilterController } from '../factories/filter/list-filter-factory'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/add-filter', adaptRoute(makeFilterController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/list-filter', adaptRoute(makeListFilterController()))
}
