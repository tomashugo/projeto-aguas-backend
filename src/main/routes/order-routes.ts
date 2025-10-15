import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth } from "../middlewares";

import {
  makeCreateOrderController,
  makeListOrderController,
  makeEditOrderController,
  makeLoadOrderController,
} from "../factories/order";

export default (router: Router): void => {
  router.post("/create-order", auth, adaptRoute(makeCreateOrderController()));
  router.get("/list-order", auth, adaptRoute(makeListOrderController()));
  router.put("/edit-order", auth, adaptRoute(makeEditOrderController()));
  router.get("/load-order/:id", auth, adaptRoute(makeLoadOrderController()));
};
