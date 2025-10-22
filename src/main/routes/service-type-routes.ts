import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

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
    contractAuth,
    adaptRoute(makeCreateServiceTypeController())
  );
  router.get(
    "/list-service-type",
    auth,
    contractAuth,
    adaptRoute(makeListServiceTypeController())
  );
  router.put(
    "/edit-service-type",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditServiceTypeController())
  );
  router.get(
    "/load-service-type/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadServiceTypeController())
  );
  router.put(
    "/load-service-type-by-name-and-contract-id",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeLoadServiceTypeByNameController())
  );
};
