import { type UploadedFileModel } from '../../../../domain/models/uploaded-file'
import { type AddUploadedFileModel } from '../../../../domain/usecases/add-upload'

export interface AddUploadedFileRepository {
  add (fileData: AddUploadedFileModel): Promise<UploadedFileModel>
}
