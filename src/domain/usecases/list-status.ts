import { type StatusModel } from "../models/status";

export interface ListStatus {
  list(): Promise<StatusModel[]>;
}
