import { type UploadedFileModel } from "../../../../domain/models/uploaded-file";

export interface LoadUploadByIdRepository {
  loadById(id: string): Promise<UploadedFileModel | null>;
}
