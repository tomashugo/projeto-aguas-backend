import { type Router } from 'express'

import { adaptRoute } from '../adapters/express/express-route-adapter'
import { auth } from '../middlewares'

import { makeCreateContactTypeController } from '../factories/contact-type/create-contact-type-factory'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/create-contact-type', auth, adaptRoute(makeCreateContactTypeController()))
}
