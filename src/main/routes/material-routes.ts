import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateMaterialController,
  makeListMaterialController,
  makeEditMaterialController,
  makeLoadMaterialController,
} from "../factories/material";

export default (router: Router): void => {
  router.post(
    "/create-material",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateMaterialController())
  );
  router.get(
    "/list-material",
    auth,
    contractAuth,
    adaptRoute(makeListMaterialController())
  );
  router.put(
    "/edit-material",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditMaterialController())
  );
  router.get(
    "/load-material/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadMaterialController())
  );
};

