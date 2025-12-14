import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, adminOrRootAuth } from "../middlewares";

import { makeListLatestTeamLocationsByDateController } from "../factories/app/list-latest-team-locations-by-date-factory";

export default (router: Router): void => {
  router.get(
    "/team-locations/latest-by-date",
    auth,
    adminOrRootAuth,
    adaptRoute(makeListLatestTeamLocationsByDateController())
  );
};
