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
import { makeListMaterialController } from "../factories/app/list-material-factory";
import { makeListWarehouseController } from "../factories/app/list-warehouse-factory";
import { makeFinalizeOrderController } from "../factories/order/finalize-order-factory";
import { makeNiOrderController } from "../factories/order";
import { makeCreateMaterialOrderController } from "../factories/material-order";
import { makeCreateTeamLocationController } from "../factories/app/create-team-location-factory";
import { makeListTeamLocationsController } from "../factories/app/list-team-locations-factory";
import { makeLoadLatestTeamLocationController } from "../factories/app/load-latest-team-location-factory";
import { makeCheckShiftStartedController } from "../factories/app/check-shift-started-factory";
import { makeAppListChecklistTemplateController } from "../factories/app/list-checklist-template-factory";
import { makeAppCreateChecklistResponseController } from "../factories/app/create-checklist-response-factory";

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
  router.post(
    "/app/create-material-order",
    jsonParser,
    auth,
    operationalAuth,
    adaptRoute(makeCreateMaterialOrderController())
  );
  router.get(
    "/app/list-material",
    auth,
    operationalAuth,
    adaptRoute(makeListMaterialController())
  );
  router.get(
    "/app/list-warehouse",
    auth,
    operationalAuth,
    adaptRoute(makeListWarehouseController())
  );
  router.post(
    "/app/team-location",
    jsonParser,
    auth,
    operationalAuth,
    adaptRoute(makeCreateTeamLocationController())
  );
  router.get(
    "/app/team-locations",
    auth,
    operationalAuth,
    adaptRoute(makeListTeamLocationsController())
  );
  router.get(
    "/app/team-location/latest",
    auth,
    operationalAuth,
    adaptRoute(makeLoadLatestTeamLocationController())
  );
  router.get(
    "/app/check-shift-started/:accountId/:date",
    auth,
    operationalAuth,
    adaptRoute(makeCheckShiftStartedController())
  );

  // Checklist routes
  router.get(
    "/app/list-checklist-template",
    auth,
    operationalAuth,
    adaptRoute(makeAppListChecklistTemplateController())
  );

  router.post(
    "/app/create-checklist-response",
    jsonParser,
    auth,
    operationalAuth,
    adaptRoute(makeAppCreateChecklistResponseController())
  );
};
