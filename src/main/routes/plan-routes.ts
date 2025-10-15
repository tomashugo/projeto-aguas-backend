import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeListPlanController,
  makeCreatePlanController,
  makeLoadPlanController,
  makeEditPlanController,
} from "../factories/plan";

export default (router: Router): void => {
  router.post("/create-plan", auth, adaptRoute(makeCreatePlanController()));
  router.get("/list-plan", auth, adaptRoute(makeListPlanController()));
  router.get("/load-plan/:id", auth, adaptRoute(makeLoadPlanController()));
  router.put("/edit-plan", auth, adaptRoute(makeEditPlanController()));
};
