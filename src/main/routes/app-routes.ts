import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import {
  auth,
  operationalAuth,
  attachmentsUpload,
  moveAttachmentsToOrderDir,
  jsonParser,
} from "../middlewares";

import { makeLoadBdiController } from "../factories/app/load-bdi-factory";
import { makeLoadOrderByIdController } from "../factories/app/load-order-by-id-factory";
import { makeLoadServiceBasketController } from "../factories/app/load-service-basket-factory";
import { makeLoadServiceBasketByDateController } from "../factories/app/load-service-basket-by-date-factory";
import { makeFinalizeOrderController } from "../factories/order/finalize-order-factory";
import { makeNiOrderController } from "../factories/order";

export default (router: Router): void => {
  router.get(
    "/app/load-bdi",
    auth,
    operationalAuth,
    adaptRoute(makeLoadBdiController())
  );
  router.get(
    "/app/load-order-by-id/:id",
    auth,
    operationalAuth,
    adaptRoute(makeLoadOrderByIdController())
  );
  router.get(
    "/app/load-service-basket/:targetAccountId/:carPlate",
    auth,
    operationalAuth,
    adaptRoute(makeLoadServiceBasketController())
  );
  router.get(
    "/app/load-service-basket-by-date/:plannedDate/:carPlate",
    auth,
    operationalAuth,
    adaptRoute(makeLoadServiceBasketByDateController())
  );
  router.post(
    "/app/finalize-order",
    auth,
    operationalAuth,
    attachmentsUpload.array("attachments"),
    moveAttachmentsToOrderDir,
    adaptRoute(makeFinalizeOrderController())
  );
  router.put(
    "/app/ni-order",
    jsonParser,
    auth,
    operationalAuth,
    adaptRoute(makeNiOrderController())
  );
};
