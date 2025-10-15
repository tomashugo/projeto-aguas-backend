import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeListPlanController,
  makeCreatePlanController,
  makeLoadPlanController,
} from "../factories/plan";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post("/create-plan", auth, adaptRoute(makeCreatePlanController()));
  router.get("/list-plan", auth, adaptRoute(makeListPlanController()));
  router.get("/load-plan/:id", auth, adaptRoute(makeLoadPlanController()));
};
