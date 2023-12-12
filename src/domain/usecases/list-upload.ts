import { type UploadedFileModel } from '../models/uploaded-file'

export interface ListUploadedFile {
  list (): Promise<UploadedFileModel[]>
  listWithSkip(skip: number): Promise<UploadedFileModel[]>
  
  listValid (): Promise<UploadedFileModel[]>
}
