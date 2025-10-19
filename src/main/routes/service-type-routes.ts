import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import {
  makeCreateServiceTypeController,
  makeListServiceTypeController,
  makeEditServiceTypeController,
  makeLoadServiceTypeController,
  makeLoadServiceTypeByNameController,
} from "../factories/service-type";

export default (router: Router): void => {
  router.post(
    "/create-service-type",
    jsonParser,
    auth,
    adaptRoute(makeCreateServiceTypeController())
  );
  router.get(
    "/list-service-type",
    auth,
    adaptRoute(makeListServiceTypeController())
  );
  router.put(
    "/edit-service-type",
    jsonParser,
    auth,
    adaptRoute(makeEditServiceTypeController())
  );
  router.get(
    "/load-service-type/:id",
    auth,
    adaptRoute(makeLoadServiceTypeController())
  );
  router.put(
    "/load-service-type-by-name-and-contract-id",
    jsonParser,
    auth,
    adaptRoute(makeLoadServiceTypeByNameController())
  );
};
