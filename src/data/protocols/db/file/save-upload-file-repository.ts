import { FileModel } from "../../../../domain/models/file";
import { UploadFileModel } from "../../../../domain/usecases/file-upload";

export interface SaveUploadedFileRepository {
  save (fileData: UploadFileModel): Promise<FileModel>
}