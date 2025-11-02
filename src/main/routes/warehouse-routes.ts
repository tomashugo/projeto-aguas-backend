import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateWarehouseController,
  makeListWarehouseController,
  makeEditWarehouseController,
  makeLoadWarehouseController,
} from "../factories/warehouse";

export default (router: Router): void => {
  router.post(
    "/create-warehouse",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateWarehouseController())
  );
  router.get(
    "/list-warehouse",
    auth,
    contractAuth,
    adaptRoute(makeListWarehouseController())
  );
  router.put(
    "/edit-warehouse",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditWarehouseController())
  );
  router.get(
    "/load-warehouse/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadWarehouseController())
  );
};
