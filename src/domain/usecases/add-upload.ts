import { type UploadedFileModel } from "../models/uploaded-file";

export interface AddUploadedFileModel {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  path: string;
  size: number;
  contractId?: string;
  origin?: string;
  fieldMappings?: Record<string, any>;
  createdAt: Date;
  createdBy: string;
}

export interface AddUploadedFile {
  add(uploadedFile: AddUploadedFileModel): Promise<UploadedFileModel>;
}
