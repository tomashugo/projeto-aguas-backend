import { type StatusModel } from "../../../../domain/models/status";
import { type CreateStatusModel } from "../../../../domain/usecases/create-status";

export interface CreateStatusRepository {
  create: (data: CreateStatusModel) => Promise<StatusModel>;
}
