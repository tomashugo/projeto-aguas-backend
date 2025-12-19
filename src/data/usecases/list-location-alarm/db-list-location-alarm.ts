import {
  type ListLocationAlarm,
  type ListLocationAlarmFilters,
  type ListLocationAlarmResult,
} from "../../../domain/usecases/list-location-alarm";
import { type ListLocationAlarmRepository } from "../../protocols/db/location-alarm/list-location-alarm-repository";

export class DbListLocationAlarm implements ListLocationAlarm {
  constructor(
    private readonly listLocationAlarmRepository: ListLocationAlarmRepository
  ) {}

  async list(filters?: ListLocationAlarmFilters): Promise<ListLocationAlarmResult> {
    return await this.listLocationAlarmRepository.list(filters);
  }
  }
}

