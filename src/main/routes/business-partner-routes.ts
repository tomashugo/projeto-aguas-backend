import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import { makeCreateBusinessPartnerController } from "../factories/business-partner/create-business-partner-factory";
import { makeLoadBusinessPartnerController } from "../factories/business-partner/load-business-partner-factory";
import { makeEditBusinessPartnerController } from "../factories/business-partner/edit-business-partner-factory";
import { makeListBusinessPartnerController } from "../factories/business-partner/list-business-partner-factory";

export default (router: Router): void => {
  router.post(
    "/create-business-partner",
    auth,
    adaptRoute(makeCreateBusinessPartnerController())
  );
  router.get(
    "/load-business-partner/:id",
    auth,
    adaptRoute(makeLoadBusinessPartnerController())
  );
  router.put(
    "/edit-business-partner",
    auth,
    adaptRoute(makeEditBusinessPartnerController())
  );
  router.get(
    "/list-business-partner",
    auth,
    adaptRoute(makeListBusinessPartnerController())
  );
};
