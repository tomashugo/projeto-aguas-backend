export interface UploadedFileModel {
  id: string
  originalName: string
  encoding: string
  mimetype: string
  destination: string
  filename: string
  size: number
  createdAt: Date
  createdBy: string
}
