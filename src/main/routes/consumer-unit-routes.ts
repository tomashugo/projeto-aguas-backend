import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateConsumerUnitController,
  makeListConsumerUnitController,
  makeEditConsumerUnitController,
  makeLoadConsumerUnitController,
} from "../factories/consumer-unit";

export default (router: Router): void => {
  router.post(
    "/create-consumer-unit",
    auth,
    adaptRoute(makeCreateConsumerUnitController())
  );
  router.get(
    "/list-consumer-unit",
    auth,
    adaptRoute(makeListConsumerUnitController())
  );
  router.put(
    "/edit-consumer-unit",
    auth,
    adaptRoute(makeEditConsumerUnitController())
  );
  router.get(
    "/load-consumer-unit/:id",
    auth,
    adaptRoute(makeLoadConsumerUnitController())
  );
};
