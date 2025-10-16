import { adaptRoute } from "../adapters/express/express-route-adapter";

import { makeLoadAccountController } from "../factories/login/load-account-factory";
import { makeLoginController } from "../factories/login/login-factory";
import { makeSignUpController } from "../factories/signup/signup-factory";

import { type Router } from "express";
import { auth, jsonParser } from "../middlewares";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post("/signup", jsonParser, auth, adaptRoute(makeSignUpController()));
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post("/login", jsonParser, adaptRoute(makeLoginController()));
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get("/load-account", auth, adaptRoute(makeLoadAccountController()));
};
