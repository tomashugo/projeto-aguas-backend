import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import {
  auth,
  contractAuth,
  jsonParser,
  operationalAuth,
  adminOrRootAuth,
} from "../middlewares";

import {
  makeCreateOrderController,
  makeListOrderController,
  makeEditOrderController,
  makeLoadOrderController,
  makeLoadOrderByNumberController,
  makeLoadOrderAttachmentController,
} from "../factories/order";
import { makeCountOrderController } from "../factories/order/count-order-factory";

export default (router: Router): void => {
  router.post(
    "/create-order",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateOrderController())
  );
  router.get(
    "/list-order",
    auth,
    contractAuth,
    adaptRoute(makeListOrderController())
  );
  router.get(
    "/list-order/:skip",
    auth,
    contractAuth,
    adaptRoute(makeListOrderController())
  );
  router.put(
    "/edit-order",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditOrderController())
  );
  router.get(
    "/load-order/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadOrderController())
  );
  router.get(
    "/load-order-by-number-and-contract-id/:number/:targetContractId",
    auth,
    contractAuth,
    adaptRoute(makeLoadOrderByNumberController())
  );
  router.get(
    "/count-order",
    auth,
    contractAuth,
    adaptRoute(makeCountOrderController())
  );
  router.get(
    /^\/order-attachment\/(.+)$/,
    auth,
    adminOrRootAuth,
    adaptRoute(makeLoadOrderAttachmentController())
  );
};
