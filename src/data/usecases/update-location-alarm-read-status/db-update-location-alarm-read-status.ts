import { type UpdateLocationAlarmReadStatus } from "../../../domain/usecases/update-location-alarm-read-status";
import { type LocationAlarmModel } from "../../../domain/models/location-alarm";
import { type UpdateLocationAlarmReadStatusRepository } from "../../protocols/db/location-alarm/update-location-alarm-read-status-repository";

export class DbUpdateLocationAlarmReadStatus
  implements UpdateLocationAlarmReadStatus
{
  constructor(
    private readonly updateLocationAlarmReadStatusRepository: UpdateLocationAlarmReadStatusRepository
  ) {}

  async updateReadStatus(
    id: string,
    isRead: boolean
  ): Promise<LocationAlarmModel | null> {
    return await this.updateLocationAlarmReadStatusRepository.updateReadStatus(
      id,
      isRead
    );
  }
}

