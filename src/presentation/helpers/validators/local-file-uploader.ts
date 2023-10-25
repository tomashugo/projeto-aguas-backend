import path from 'path'
import fs from 'fs'

import { File } from "../../../domain/models/file"
import { UploadedFile } from "../../../domain/models/uploaded-file"
import { FileUpload } from "../../../domain/usecases/file-upload"

export class LocalFileUploader implements FileUpload {
  async upload (file: File): Promise<UploadedFile> {
    let newPath = path.join(__dirname, 'uploads') + '/' + file.name

    fs.writeFileSync(newPath, file.content)
    
    return {
      path: newPath
    }
  }
}