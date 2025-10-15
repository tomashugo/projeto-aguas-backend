import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateTeamController,
  makeListTeamController,
  makeEditTeamController,
  makeLoadTeamController,
} from "../factories/team";

export default (router: Router): void => {
  router.post("/create-team", auth, adaptRoute(makeCreateTeamController()));
  router.get("/list-team", auth, adaptRoute(makeListTeamController()));
  router.put("/edit-team", auth, adaptRoute(makeEditTeamController()));
  router.get("/load-team/:id", auth, adaptRoute(makeLoadTeamController()));
};
