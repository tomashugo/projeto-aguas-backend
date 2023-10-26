import { type UploadedFileModel } from '../../../../domain/models/uploaded-file'

export interface ListUploadedFileRepository {
  list (): Promise<UploadedFileModel[]>
  listValid (): Promise<UploadedFileModel[]>
}
