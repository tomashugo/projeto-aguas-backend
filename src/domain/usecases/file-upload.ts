import { UploadedFile } from '../models/uploaded-file'
import { File } from '../models/file'

export interface FileUpload {
  upload (file: File): Promise<UploadedFile>
}