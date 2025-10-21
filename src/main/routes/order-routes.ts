import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateOrderController,
  makeListOrderController,
  makeEditOrderController,
  makeLoadOrderController,
  makeLoadOrderByNumberController,
} from "../factories/order";
import { makeCountOrderController } from "../factories/order/count-order-factory";

export default (router: Router): void => {
  router.post(
    "/create-order",
    jsonParser,
    auth,
    adaptRoute(makeCreateOrderController())
  );
  router.get("/list-order", auth, contractAuth, adaptRoute(makeListOrderController()));
  router.get("/list-order/:skip", auth, contractAuth, adaptRoute(makeListOrderController()));
  router.put(
    "/edit-order",
    jsonParser,
    auth,
    adaptRoute(makeEditOrderController())
  );
  router.get("/load-order/:id", auth, adaptRoute(makeLoadOrderController()));
  router.get(
    "/load-order-by-number-and-contract-id/:number/:contractId",
    auth,
    adaptRoute(makeLoadOrderByNumberController())
  );
  router.get("/count-order", auth, contractAuth, adaptRoute(makeCountOrderController()));
};
