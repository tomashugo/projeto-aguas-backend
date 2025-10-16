export interface UploadedFileModel {
  id: string;
  originalName: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  size: number;
  status: "valid" | "invalid" | "waiting" | "working";
  contractId?: string;
  origin?: string;
  fieldMappings?: Record<string, any>;
  createdAt: Date;
  createdBy: string;
}
