import { type UploadedFileModel } from '../models/uploaded-file'

export interface ListUploadedFile {
  list (): Promise<UploadedFileModel[]>
  listValid (): Promise<UploadedFileModel[]>
}
