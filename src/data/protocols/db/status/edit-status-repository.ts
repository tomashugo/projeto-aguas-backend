import { type StatusModel } from "../../../../domain/models/status";

export interface EditStatusRepository {
  edit: (data: StatusModel) => Promise<StatusModel>;
}
