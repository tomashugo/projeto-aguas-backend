import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import { makeListContactTypeController } from "../factories/contact-type/list-contact-type-factory";
import { makeCreateContactTypeController } from "../factories/contact-type/create-contact-type-factory";

export default (router: Router): void => {
  router.post(
    "/create-contact-type",
    jsonParser,
    auth,
    adaptRoute(makeCreateContactTypeController())
  );
  router.get(
    "/list-contact-type",
    auth,
    adaptRoute(makeListContactTypeController())
  );
};
