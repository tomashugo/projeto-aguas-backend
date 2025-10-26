import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth } from "../middlewares";

import { makeRouteMultiSkillController } from "../factories/route/route-multi-skill-factory";

export default (router: Router): void => {
  router.get(
    "/route-multi-skill/:targetContractId",
    auth,
    contractAuth,
    adaptRoute(makeRouteMultiSkillController())
  );
};
