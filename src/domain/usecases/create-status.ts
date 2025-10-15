import { type StatusModel } from "../models/status";

export interface CreateStatusModel {
  name: string;
  contractId: string;
}

export interface CreateStatus {
  create(status: CreateStatusModel): Promise<StatusModel>;
}
