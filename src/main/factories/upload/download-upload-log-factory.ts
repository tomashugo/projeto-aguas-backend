import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { UploadedFileMongoRepository } from "../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository";
import { DbLoadUploadById } from "../../../data/usecases/load-upload-by-id/db-load-upload-by-id";
import { DownloadUploadLogController } from "../../../presentation/controllers/upload/download-upload-log-controller";

export const makeDownloadUploadLogController = (): Controller => {
  const uploadedFileMongoRepository = new UploadedFileMongoRepository();
  const dbLoadUploadById = new DbLoadUploadById(uploadedFileMongoRepository);
  const downloadUploadLogController = new DownloadUploadLogController(
    dbLoadUploadById
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    downloadUploadLogController,
    logMongoRepository
  );
};
