import { type StatusModel } from "../models/status";

export interface LoadStatus {
  load(id: string): Promise<StatusModel | null>;
}
