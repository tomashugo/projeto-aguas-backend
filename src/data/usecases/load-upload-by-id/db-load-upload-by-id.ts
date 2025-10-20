import { type LoadUploadById } from "../../../domain/usecases/load-upload-by-id";
import { type UploadedFileModel } from "../../../domain/models/uploaded-file";
import { type LoadUploadByIdRepository } from "../../protocols/db/uploaded-file/load-upload-by-id-repository";

export class DbLoadUploadById implements LoadUploadById {
  constructor(
    private readonly loadUploadByIdRepository: LoadUploadByIdRepository
  ) {}

  async loadById(id: string): Promise<UploadedFileModel | null> {
    return await this.loadUploadByIdRepository.loadById(id);
  }
}
