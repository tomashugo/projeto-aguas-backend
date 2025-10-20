import { type EditUpload } from "../../../domain/usecases/edit-upload";
import { type UploadedFileModel } from "../../../domain/models/uploaded-file";
import { type EditUploadedFileRepository } from "../../protocols/db/uploaded-file/edit-uploaded-file-repository";

export class DbEditUpload implements EditUpload {
  constructor(
    private readonly editUploadedFileRepository: EditUploadedFileRepository
  ) {}

  async edit(uploadData: UploadedFileModel): Promise<UploadedFileModel> {
    return await this.editUploadedFileRepository.edit(uploadData);
  }
}

