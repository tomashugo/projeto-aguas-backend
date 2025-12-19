import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateLocationAlarmController,
  makeListLocationAlarmController,
  makeLoadLocationAlarmController,
  makeEndLocationAlarmController,
  makeUpdateLocationAlarmReadStatusController,
  makeCountActiveUnreadLocationAlarmsController,
} from "../factories/location-alarm";

export default (router: Router): void => {
  router.post(
    "/location-alarms",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateLocationAlarmController())
  );
  router.get(
    "/location-alarms",
    auth,
    contractAuth,
    adaptRoute(makeListLocationAlarmController())
  );
  router.get(
    "/location-alarms/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadLocationAlarmController())
  );
  router.patch(
    "/location-alarms/:id/end",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEndLocationAlarmController())
  );
  router.patch(
    "/location-alarms/:id/read-status",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeUpdateLocationAlarmReadStatusController())
  );
  router.get(
    "/location-alarms/count/active-unread",
    auth,
    contractAuth,
    adaptRoute(makeCountActiveUnreadLocationAlarmsController())
  );
};

