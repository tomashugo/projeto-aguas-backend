import { type EndLocationAlarm } from "../../../domain/usecases/end-location-alarm";
import { type LocationAlarmModel } from "../../../domain/models/location-alarm";
import { type EndLocationAlarmRepository } from "../../protocols/db/location-alarm/end-location-alarm-repository";

export class DbEndLocationAlarm implements EndLocationAlarm {
  constructor(
    private readonly endLocationAlarmRepository: EndLocationAlarmRepository
  ) {}

  async end(id: string, endedAt?: Date): Promise<LocationAlarmModel | null> {
    const endDate = endedAt ?? new Date();
    return await this.endLocationAlarmRepository.end(id, endDate);
  }
}

