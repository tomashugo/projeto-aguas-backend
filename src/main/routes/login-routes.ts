import { adaptRoute } from "../adapters/express/express-route-adapter";

import { makeLoadAccountController } from "../factories/login/load-account-factory";
import { makeLoginController } from "../factories/login/login-factory";
import { makeSignUpController } from "../factories/signup/signup-factory";
import { makeListAccountController } from "../factories/account/list-account-factory";
import { makeLoadAccountByIdController } from "../factories/account/load-account-by-id-factory";
import { makeEditAccountController } from "../factories/account/edit-account-factory";

import { type Router } from "express";
import { auth, jsonParser, rootAuth, adminAuth } from "../middlewares";

export default (router: Router): void => {
  // Endpoint público (sem autenticação)
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post("/login", jsonParser, adaptRoute(makeLoginController()));

  // Endpoints administrativos (apenas usuários ADMIN)
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/signup",
    jsonParser,
    auth,
    adminAuth,
    adaptRoute(makeSignUpController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/load-account",
    auth,
    adminAuth,
    adaptRoute(makeLoadAccountController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/list-accounts",
    auth,
    adminAuth,
    rootAuth,
    adaptRoute(makeListAccountController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/load-account-by-id/:id",
    auth,
    adminAuth,
    rootAuth,
    adaptRoute(makeLoadAccountByIdController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.put(
    "/edit-account/:id",
    jsonParser,
    auth,
    adminAuth,
    rootAuth,
    adaptRoute(makeEditAccountController())
  );
};
