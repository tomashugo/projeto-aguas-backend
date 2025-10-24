import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, operationalAuth } from "../middlewares";

import { makeLoadBdiController } from "../factories/app/load-bdi-factory";

export default (router: Router): void => {
  router.get(
    "/app/load-bdi",
    auth,
    operationalAuth,
    adaptRoute(makeLoadBdiController())
  );
};
