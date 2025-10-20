import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { UploadedFileMongoRepository } from "../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository";
import { DbEditUpload } from "../../../data/usecases/edit-upload/db-edit-upload";
import { EditUploadController } from "../../../presentation/controllers/upload/edit-upload-controller";

export const makeEditUploadController = (): Controller => {
  const uploadedFileMongoRepository = new UploadedFileMongoRepository();
  const dbEditUpload = new DbEditUpload(uploadedFileMongoRepository);
  const editUploadController = new EditUploadController(dbEditUpload);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editUploadController, logMongoRepository);
};

