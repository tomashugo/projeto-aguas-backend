import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import {
  makeCreateContractController,
  makeListContractController,
  makeEditContractController,
  makeLoadContractController,
} from "../factories/contract";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/create-contract",
    jsonParser,
    auth,
    adaptRoute(makeCreateContractController())
  );
  router.get("/list-contract", auth, adaptRoute(makeListContractController()));
  router.put(
    "/edit-contract",
    jsonParser,
    auth,
    adaptRoute(makeEditContractController())
  );
  router.get(
    "/load-contract/:id",
    auth,
    adaptRoute(makeLoadContractController())
  );
};
