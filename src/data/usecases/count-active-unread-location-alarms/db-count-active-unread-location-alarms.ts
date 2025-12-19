import { type CountActiveUnreadLocationAlarms } from "../../../domain/usecases/count-active-unread-location-alarms";
import { type CountActiveUnreadLocationAlarmsRepository } from "../../protocols/db/location-alarm/count-active-unread-location-alarms-repository";

export class DbCountActiveUnreadLocationAlarms
  implements CountActiveUnreadLocationAlarms
{
  constructor(
    private readonly countActiveUnreadLocationAlarmsRepository: CountActiveUnreadLocationAlarmsRepository
  ) {}

  async count(contractId?: string): Promise<number> {
    return await this.countActiveUnreadLocationAlarmsRepository.count(
      contractId
    );
  }
}

