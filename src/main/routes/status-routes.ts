import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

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
    adaptRoute(makeCreateStatusController())
  );
  router.get("/list-status", auth, adaptRoute(makeListStatusController()));
  router.put(
    "/edit-status",
    jsonParser,
    auth,
    adaptRoute(makeEditStatusController())
  );
  router.get("/load-status/:id", auth, adaptRoute(makeLoadStatusController()));
};
