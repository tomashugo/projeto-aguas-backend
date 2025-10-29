import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, rootAuth, jsonParser, adminOrRootAuth } from "../middlewares";

import {
  makeCreateStatusController,
  makeListStatusController,
  makeEditStatusController,
  makeLoadStatusController,
} from "../factories/status";

export default (router: Router): void => {
  router.post(
    "/create-status",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeCreateStatusController())
  );
  router.get(
    "/list-status",
    auth,
    adminOrRootAuth,
    adaptRoute(makeListStatusController())
  );
  router.put(
    "/edit-status",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeEditStatusController())
  );
  router.get(
    "/load-status/:id",
    auth,
    rootAuth,
    adaptRoute(makeLoadStatusController())
  );
};
