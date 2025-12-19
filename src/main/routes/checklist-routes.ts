import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateChecklistTemplateController,
  makeListChecklistTemplateController,
  makeLoadChecklistTemplateController,
  makeEditChecklistTemplateController,
  makeDeleteChecklistTemplateController,
  makeDeleteChecklistTemplateFieldController,
  makeListChecklistResponseController,
  makeLoadChecklistResponseController,
} from "../factories/checklist";

export default (router: Router): void => {
  // Checklist Template routes
  router.post(
    "/create-checklist-template",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateChecklistTemplateController())
  );

  router.get(
    "/list-checklist-template",
    auth,
    contractAuth,
    adaptRoute(makeListChecklistTemplateController())
  );

  router.get(
    "/load-checklist-template/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadChecklistTemplateController())
  );

  router.put(
    "/edit-checklist-template",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditChecklistTemplateController())
  );

  router.delete(
    "/delete-checklist-template/:id",
    auth,
    contractAuth,
    adaptRoute(makeDeleteChecklistTemplateController())
  );

  router.delete(
    "/delete-checklist-template-field/:id",
    auth,
    contractAuth,
    adaptRoute(makeDeleteChecklistTemplateFieldController())
  );

  // Checklist Response routes
  router.get(
    "/list-checklist-response",
    auth,
    contractAuth,
    adaptRoute(makeListChecklistResponseController())
  );

  router.get(
    "/load-checklist-response/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadChecklistResponseController())
  );
};

