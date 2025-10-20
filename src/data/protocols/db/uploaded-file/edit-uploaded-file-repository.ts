import { type UploadedFileModel } from "../../../../domain/models/uploaded-file";

export interface EditUploadedFileRepository {
  edit(uploadData: UploadedFileModel): Promise<UploadedFileModel>;
}

