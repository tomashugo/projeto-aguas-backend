import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { UploadedFileMongoRepository } from "../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository";
import { LoadUploadByIdController } from "../../../presentation/controllers/upload/load-upload-by-id-controller";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";

export const makeLoadUploadByIdController = (): Controller => {
  const uploadedFileMongoRepository = new UploadedFileMongoRepository();
  const loadUploadByIdController = new LoadUploadByIdController(
    uploadedFileMongoRepository
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadUploadByIdController,
    logMongoRepository
  );
};
