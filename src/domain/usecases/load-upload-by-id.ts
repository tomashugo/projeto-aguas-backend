import { type UploadedFileModel } from "../models/uploaded-file";

export interface LoadUploadById {
  loadById(id: string): Promise<UploadedFileModel | null>;
}
