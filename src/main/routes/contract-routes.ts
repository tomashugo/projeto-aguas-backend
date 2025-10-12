import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateContractController,
  makeListContractController,
} from "../factories/contract";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/create-contract",
    auth,
    adaptRoute(makeCreateContractController())
  );
  router.get("/list-contract", auth, adaptRoute(makeListContractController()));
};
