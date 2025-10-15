import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateStatusController,
  makeListStatusController,
  makeEditStatusController,
  makeLoadStatusController,
} from "../factories/status";

export default (router: Router): void => {
  router.post("/create-status", auth, adaptRoute(makeCreateStatusController()));
  router.get("/list-status", auth, adaptRoute(makeListStatusController()));
  router.put("/edit-status", auth, adaptRoute(makeEditStatusController()));
  router.get("/load-status/:id", auth, adaptRoute(makeLoadStatusController()));
};
