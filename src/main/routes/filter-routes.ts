import { adaptRoute } from '../adapters/express/express-route-adapter'
import { makeFilterController } from '../factories/filter/filter-factory'

import { type Router } from 'express'
import { makeEditFilterController } from '../factories/filter/edit-filter-factory'
import { makeListFilterController } from '../factories/filter/list-filter-factory'
import { makeLoadFilterByIdController } from '../factories/filter/load-filter-by-id-factory'
import { auth } from '../middlewares'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/add-filter', auth, adaptRoute(makeFilterController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/list-filter', auth, adaptRoute(makeListFilterController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/list-filter/:skip', auth, adaptRoute(makeListFilterController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get('/load-filter-by-id/:id', auth, adaptRoute(makeLoadFilterByIdController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/edit-filter', auth, adaptRoute(makeEditFilterController()))
}