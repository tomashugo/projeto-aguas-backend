import { type StatusModel } from "../../../../domain/models/status";

export interface LoadStatusRepository {
  load: (id: string) => Promise<StatusModel | null>;
}
