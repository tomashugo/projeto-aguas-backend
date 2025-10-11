import { type Router } from 'express'

import { adaptRoute } from '../adapters/express/express-route-adapter'
import { auth } from '../middlewares'

import { makeCreateContactController } from '../factories/contact/create-contact-factory'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/create-contact', auth, adaptRoute(makeCreateContactController()))
}
