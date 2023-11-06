import { adaptRoute } from '../adapters/express/express-route-adapter'

import { makeLoadAccountByAccessTokenController } from '../factories/login/load-account-by-access-token-factory'
import { makeLoginController } from '../factories/login/login-factory'
import { makeSignUpController } from '../factories/signup/signup-factory'

import { type Router } from 'express'
import { auth } from '../middlewares'

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/signup', auth, adaptRoute(makeSignUpController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/login', adaptRoute(makeLoginController()))
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post('/load-account-by-access-token', auth, adaptRoute(makeLoadAccountByAccessTokenController()))
}
