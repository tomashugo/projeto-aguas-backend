import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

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
    contractAuth,
    adaptRoute(makeCreateConsumerUnitController())
  );
  router.get(
    "/list-consumer-unit",
    auth,
    contractAuth,
    adaptRoute(makeListConsumerUnitController())
  );
  router.get(
    "/list-consumer-unit/:skip",
    auth,
    contractAuth,
    adaptRoute(makeListConsumerUnitController())
  );
  router.put(
    "/edit-consumer-unit",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditConsumerUnitController())
  );
  router.get(
    "/load-consumer-unit/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadConsumerUnitController())
  );
  router.put(
    "/load-consumer-unit-by-installation-and-contract-id",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeLoadConsumerUnitByInstallationAndContractIdController())
  );
  router.get(
    "/count-consumer-unit",
    auth,
    contractAuth,
    adaptRoute(makeCountConsumerUnitController())
  );
};
