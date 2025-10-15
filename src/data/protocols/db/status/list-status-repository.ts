import { type StatusModel } from "../../../../domain/models/status";

export interface ListStatusRepository {
  list: () => Promise<StatusModel[]>;
}
