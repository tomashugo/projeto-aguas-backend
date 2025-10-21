import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import {
  makeCreateConsumerUnitController,
  makeListConsumerUnitController,
  makeEditConsumerUnitController,
  makeLoadConsumerUnitController,
  makeLoadConsumerUnitByInstallationAndContractIdController,
} from "../factories/consumer-unit";
import { makeCountConsumerUnitController } from "../factories/consumer-unit/count-consumer-unit-factory";

export default (router: Router): void => {
  router.post(
    "/create-consumer-unit",
    jsonParser,
    auth,
    adaptRoute(makeCreateConsumerUnitController())
  );
  router.get(
    "/list-consumer-unit",
    auth,
    adaptRoute(makeListConsumerUnitController())
  );
  router.get(
    "/list-consumer-unit/:skip",
    auth,
    adaptRoute(makeListConsumerUnitController())
  );
  router.put(
    "/edit-consumer-unit",
    jsonParser,
    auth,
    adaptRoute(makeEditConsumerUnitController())
  );
  router.get(
    "/load-consumer-unit/:id",
    auth,
    adaptRoute(makeLoadConsumerUnitController())
  );
  router.put(
    "/load-consumer-unit-by-installation-and-contract-id",
    jsonParser,
    auth,
    adaptRoute(makeLoadConsumerUnitByInstallationAndContractIdController())
  );
  router.get(
    "/count-consumer-unit",
    auth,
    adaptRoute(makeCountConsumerUnitController())
  );
};
