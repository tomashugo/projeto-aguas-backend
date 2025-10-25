import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, rootAuth } from "../middlewares";

import { makeListServiceBasketController } from "../factories/service-basket";

export default (router: Router): void => {
  // Root users: access all service baskets
  router.get(
    "/list-service-basket",
    auth,
    rootAuth,
    adaptRoute(makeListServiceBasketController())
  );

  // Non-root users: access service baskets for specific contract
  router.get(
    "/list-service-basket/:contractId",
    auth,
    adaptRoute(makeListServiceBasketController())
  );
};
