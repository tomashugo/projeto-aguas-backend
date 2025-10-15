import { type StatusModel } from "../models/status";

export interface EditStatus {
  edit(statusData: StatusModel): Promise<StatusModel>;
}
