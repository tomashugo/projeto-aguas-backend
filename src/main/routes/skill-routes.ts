import { type Router } from "express";

import { adaptRoute } from "../adapters/express/express-route-adapter";
import { auth, jsonParser } from "../middlewares";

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
    adaptRoute(makeCreateSkillController())
  );
  router.get("/list-skill", auth, adaptRoute(makeListSkillController()));
  router.put(
    "/edit-skill",
    jsonParser,
    auth,
    adaptRoute(makeEditSkillController())
  );
  router.get("/load-skill/:id", auth, adaptRoute(makeLoadSkillController()));
};
