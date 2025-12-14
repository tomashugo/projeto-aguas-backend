import { type ListLatestTeamLocationsByDate } from "../../../domain/usecases/list-latest-team-locations-by-date";
import { type TeamLocationModel } from "../../../domain/models/team-location";
import { type ListLatestTeamLocationsByDateRepository } from "../../protocols/db/team-location/list-latest-team-locations-by-date-repository";

export class DbListLatestTeamLocationsByDate
  implements ListLatestTeamLocationsByDate
{
  constructor(
    private readonly listLatestTeamLocationsByDateRepository: ListLatestTeamLocationsByDateRepository
  ) {}

  async listLatestByDate(date: string): Promise<TeamLocationModel[]> {
    return await this.listLatestTeamLocationsByDateRepository.listLatestByDate(
      date
    );
  }
}

