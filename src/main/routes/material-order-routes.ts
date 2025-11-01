import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeEditMaterialOrderController,
  makeListMaterialOrderController,
} from "../factories/material-order";

export default (router: Router): void => {
  router.get(
    "/list-material-order",
    auth,
    contractAuth,
    adaptRoute(makeListMaterialOrderController())
  );
  router.put(
    "/edit-material-order",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditMaterialOrderController())
  );
};
