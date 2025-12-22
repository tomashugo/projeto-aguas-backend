import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, rootAuth, jsonParser } from "../middlewares";

import {
  makeCreateBaseController,
  makeListBaseController,
  makeLoadBaseController,
  makeEditBaseController,
  makeDeleteBaseController,
} from "../factories/base";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/create-base",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeCreateBaseController())
  );
  router.get("/list-base", auth, rootAuth, adaptRoute(makeListBaseController()));
  router.get(
    "/load-base/:id",
    auth,
    rootAuth,
    adaptRoute(makeLoadBaseController())
  );
  router.put(
    "/edit-base",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeEditBaseController())
  );
  router.delete(
    "/delete-base/:id",
    auth,
    rootAuth,
    adaptRoute(makeDeleteBaseController())
  );
};

