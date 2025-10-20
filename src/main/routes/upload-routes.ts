import { adaptRoute } from "../adapters/express/express-route-adapter";
import { makeListUploadsController } from "../factories/upload/list-uploads-factory";
import { makeListValidUploadsController } from "../factories/upload/list-valid-uploads-factory";
import { makeUploadController } from "../factories/upload/upload-factory";
import { makeLoadUploadByIdController } from "../factories/upload/load-upload-by-id-factory";
import { makeEditUploadController } from "../factories/upload/edit-upload-factory";
import { makeDownloadUploadLogController } from "../factories/upload/download-upload-log-factory";
import { auth, jsonParser } from "../middlewares";

import { upload } from "../middlewares/upload-middleware";

import { type Router } from "express";

export default (router: Router): void => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.post(
    "/upload",
    auth,
    upload.single("file"),
    adaptRoute(makeUploadController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get("/list-uploads", auth, adaptRoute(makeListUploadsController()));
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/list-uploads/:skip",
    auth,
    adaptRoute(makeListUploadsController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/list-valid-uploads",
    auth,
    adaptRoute(makeListValidUploadsController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/load-upload/:id",
    auth,
    adaptRoute(makeLoadUploadByIdController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.put(
    "/edit-upload",
    jsonParser,
    auth,
    adaptRoute(makeEditUploadController())
  );
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  router.get(
    "/upload-process-log-download/:id",
    auth,
    adaptRoute(makeDownloadUploadLogController())
  );
};
