import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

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
    contractAuth,
    adaptRoute(makeCreateTeamController())
  );
  router.get(
    "/list-team",
    auth,
    contractAuth,
    adaptRoute(makeListTeamController())
  );
  router.put(
    "/edit-team",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditTeamController())
  );
  router.get(
    "/load-team/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadTeamController())
  );
};
