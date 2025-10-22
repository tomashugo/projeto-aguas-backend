import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import { makeCreateContactController } from "../factories/contact/create-contact-factory";
import { makeListContactController } from "../factories/contact/list-contact-factory";
import { makeLoadContactController } from "../factories/contact/load-contact-factory";
import { makeEditContactController } from "../factories/contact/edit-contact-factory";

export default (router: Router): void => {
  router.post(
    "/create-contact",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateContactController())
  );
  router.get(
    "/list-contact",
    auth,
    contractAuth,
    adaptRoute(makeListContactController())
  );
  router.get(
    "/load-contact/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadContactController())
  );
  router.put(
    "/edit-contact",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditContactController())
  );
};
