import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, rootAuth, jsonParser } from "../middlewares";

import {
  makeListPlanController,
  makeCreatePlanController,
  makeLoadPlanController,
  makeEditPlanController,
} from "../factories/plan";

export default (router: Router): void => {
  router.post(
    "/create-plan",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeCreatePlanController())
  );
  router.get("/list-plan", auth, rootAuth, adaptRoute(makeListPlanController()));
  router.get("/load-plan/:id", auth, rootAuth, adaptRoute(makeLoadPlanController()));
  router.put(
    "/edit-plan",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeEditPlanController())
  );
};
