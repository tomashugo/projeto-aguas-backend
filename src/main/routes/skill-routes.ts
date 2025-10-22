import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, contractAuth, jsonParser } from "../middlewares";

import {
  makeCreateSkillController,
  makeListSkillController,
  makeEditSkillController,
  makeLoadSkillController,
} from "../factories/skill";

export default (router: Router): void => {
  router.post(
    "/create-skill",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeCreateSkillController())
  );
  router.get(
    "/list-skill",
    auth,
    contractAuth,
    adaptRoute(makeListSkillController())
  );
  router.put(
    "/edit-skill",
    jsonParser,
    auth,
    contractAuth,
    adaptRoute(makeEditSkillController())
  );
  router.get(
    "/load-skill/:id",
    auth,
    contractAuth,
    adaptRoute(makeLoadSkillController())
  );
};
