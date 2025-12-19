import { type LoadLocationAlarm } from "../../../domain/usecases/load-location-alarm";
import { type LocationAlarmModel } from "../../../domain/models/location-alarm";
import { type LoadLocationAlarmRepository } from "../../protocols/db/location-alarm/load-location-alarm-repository";

export class DbLoadLocationAlarm implements LoadLocationAlarm {
  constructor(
    private readonly loadLocationAlarmRepository: LoadLocationAlarmRepository
  ) {}

  async load(id: string): Promise<LocationAlarmModel | null> {
    return await this.loadLocationAlarmRepository.load(id);
  }
}

