import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, adminAuth } from "../middlewares";

import { makeListServiceBasketController } from "../factories/service-basket";
import { makeLoadServiceBasketByIdController } from "../factories/service-basket/load-service-basket-by-id-factory";

export default (router: Router): void => {
  // All admin users: root sees all, non-root sees only their contract's service baskets
  router.get(
    "/list-service-basket",
    auth,
    adminAuth,
    adaptRoute(makeListServiceBasketController())
  );

  // Non-root users: access service baskets for specific contract
  router.get(
    "/list-service-basket/:targetContractId",
    auth,
    adaptRoute(makeListServiceBasketController())
  );

  // Load service basket by ID with authorization logic
  router.get(
    "/load-service-basket/:id",
    auth,
    adaptRoute(makeLoadServiceBasketByIdController())
  );
};
