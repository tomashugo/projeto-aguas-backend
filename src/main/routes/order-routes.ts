import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

import {
  makeCreateOrderController,
  makeListOrderController,
  makeEditOrderController,
  makeLoadOrderController,
} from "../factories/order";

export default (router: Router): void => {
  router.post(
    "/create-order",
    jsonParser,
    auth,
    adaptRoute(makeCreateOrderController())
  );
  router.get("/list-order", auth, adaptRoute(makeListOrderController()));
  router.put(
    "/edit-order",
    jsonParser,
    auth,
    adaptRoute(makeEditOrderController())
  );
  router.get("/load-order/:id", auth, adaptRoute(makeLoadOrderController()));
};
