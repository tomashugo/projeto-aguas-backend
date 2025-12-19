import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";

export interface FindActiveAlarmByAccountAndTypeRepository {
  findActiveByAccountAndType(
    accountId: string,
    type: "no_location" | "outdated_location" | "off_route"
  ): Promise<LocationAlarmModel | null>;
}

