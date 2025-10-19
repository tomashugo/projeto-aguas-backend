import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import {
  makeCreateTeamController,
  makeListTeamController,
  makeEditTeamController,
  makeLoadTeamController,
} from "../factories/team";

export default (router: Router): void => {
  router.post(
    "/create-team",
    jsonParser,
    auth,
    adaptRoute(makeCreateTeamController())
  );
  router.get("/list-team", auth, adaptRoute(makeListTeamController()));
  router.put(
    "/edit-team",
    jsonParser,
    auth,
    adaptRoute(makeEditTeamController())
  );
  router.get("/load-team/:id", auth, adaptRoute(makeLoadTeamController()));
};
