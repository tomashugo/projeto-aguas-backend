import { type UploadedFileModel } from "../models/uploaded-file";

export interface EditUpload {
  edit(uploadData: UploadedFileModel): Promise<UploadedFileModel>;
}

