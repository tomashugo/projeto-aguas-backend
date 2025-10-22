import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import { makeCreateBusinessPartnerController } from "../factories/business-partner/create-business-partner-factory";
import { makeLoadBusinessPartnerController } from "../factories/business-partner/load-business-partner-factory";
import { makeEditBusinessPartnerController } from "../factories/business-partner/edit-business-partner-factory";
import { makeListBusinessPartnerController } from "../factories/business-partner/list-business-partner-factory";
import { makeLoadBusinessPartnerByNameAndContractIdController } from "../factories/business-partner/load-business-partner-by-name-and-contract-id-factory";
import { makeCountBusinessPartnerController } from "../factories/business-partner/count-business-partner-factory";

export default (router: Router): void => {
  router.post(
    "/create-business-partner",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateBusinessPartnerController())
  );
  router.get(
    "/load-business-partner/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadBusinessPartnerController())
  );
  router.put(
    "/edit-business-partner",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditBusinessPartnerController())
  );
  router.get(
    "/list-business-partner",
    auth,
    contractAuth,
    adaptRoute(makeListBusinessPartnerController())
  );
  router.get(
    "/list-business-partner/:skip",
    auth,
    contractAuth,
    adaptRoute(makeListBusinessPartnerController())
  );
  router.put(
    "/load-business-partner-by-name-and-contract-id",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeLoadBusinessPartnerByNameAndContractIdController())
  );
  router.get(
    "/count-business-partner",
    auth,
    contractAuth,
    adaptRoute(makeCountBusinessPartnerController())
  );
};
