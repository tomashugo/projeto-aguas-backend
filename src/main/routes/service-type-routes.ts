import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateServiceTypeController,
  makeListServiceTypeController,
  makeEditServiceTypeController,
  makeLoadServiceTypeController,
} from "../factories/service-type";

export default (router: Router): void => {
  router.post(
    "/create-service-type",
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
    auth,
    adaptRoute(makeEditServiceTypeController())
  );
  router.get(
    "/load-service-type/:id",
    auth,
    adaptRoute(makeLoadServiceTypeController())
  );
};
