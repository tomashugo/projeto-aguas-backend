import { type Router } from "express";
import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser, rootAuth } from "../middlewares";
import { makeGeocodeAddressController } from "../factories/geocode/geocode-address-factory";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/geocode-address",
    jsonParser,
    auth,
    rootAuth,
    adaptRoute(makeGeocodeAddressController())
  );
};

