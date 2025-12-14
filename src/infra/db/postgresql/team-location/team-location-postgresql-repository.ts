import { prisma } from "../helpers/prisma-client";
import { type TeamLocationModel } from "../../../../domain/models/team-location";
import { type CreateTeamLocationModel } from "../../../../domain/usecases/create-team-location";
import { type CreateTeamLocationRepository } from "../../../../data/protocols/db/team-location/create-team-location-repository";
import { type ListTeamLocationsRepository } from "../../../../data/protocols/db/team-location/list-team-locations-repository";
import { type LoadLatestTeamLocationRepository } from "../../../../data/protocols/db/team-location/load-latest-team-location-repository";
import { type ListLatestTeamLocationsByDateRepository } from "../../../../data/protocols/db/team-location/list-latest-team-locations-by-date-repository";
import { type ListTeamLocationsModel } from "../../../../domain/usecases/list-team-locations";

export class TeamLocationPostgresqlRepository
  implements
    CreateTeamLocationRepository,
    ListTeamLocationsRepository,
    LoadLatestTeamLocationRepository,
    ListLatestTeamLocationsByDateRepository
{
  async create(
    teamLocation: CreateTeamLocationModel
  ): Promise<TeamLocationModel> {
    // Validate accountId exists
    const account = await prisma.account.findUnique({
      where: { id: teamLocation.accountId },
    });
    if (!account) {
      throw new Error("Invalid accountId");
    }

    // Validate latitude range (-90 to 90)
    if (
      teamLocation.latitude < -90 ||
      teamLocation.latitude > 90 ||
      isNaN(teamLocation.latitude)
    ) {
      throw new Error("Latitude must be between -90 and 90");
    }

    // Validate longitude range (-180 to 180)
    if (
      teamLocation.longitude < -180 ||
      teamLocation.longitude > 180 ||
      isNaN(teamLocation.longitude)
    ) {
      throw new Error("Longitude must be between -180 and 180");
    }

    return await prisma.teamLocation.create({
      data: {
        accountId: teamLocation.accountId,
        latitude: teamLocation.latitude,
        longitude: teamLocation.longitude,
        timestamp: teamLocation.timestamp,
      },
    });
  }

  async list(filters: ListTeamLocationsModel): Promise<TeamLocationModel[]> {
    const whereClause: any = {
      accountId: filters.accountId,
    };

    // Add date filters if provided
    if (filters.startDate || filters.endDate) {
      whereClause.timestamp = {};
      if (filters.startDate) {
        whereClause.timestamp.gte = filters.startDate;
      }
      if (filters.endDate) {
        whereClause.timestamp.lte = filters.endDate;
      }
    }

    const limit = filters.limit ?? 100;

    return await prisma.teamLocation.findMany({
      where: whereClause,
      orderBy: {
        timestamp: "desc",
      },
      take: limit,
    });
  }

  async loadLatest(accountId: string): Promise<TeamLocationModel | null> {
    return await prisma.teamLocation.findFirst({
      where: { accountId },
      orderBy: {
        timestamp: "desc",
      },
    });
  }

  async listLatestByDate(date: string): Promise<TeamLocationModel[]> {
    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    // Query to get the latest location for each account on the given date
    // Converting from UTC (database) to UTC-3 (America/Sao_Paulo) for date comparison
    const result = await prisma.$queryRaw<
      Array<{
        id: string;
        accountId: string;
        latitude: number;
        longitude: number;
        timestamp: Date;
        createdAt: Date;
        updatedAt: Date;
      }>
    >`
      SELECT DISTINCT ON (tl."accountId")
        tl.id,
        tl."accountId",
        tl.latitude,
        tl.longitude,
        tl.timestamp,
        tl."createdAt",
        tl."updatedAt"
      FROM team_locations tl
      WHERE DATE(tl.timestamp AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo') = ${date}::date
      ORDER BY tl."accountId", tl.timestamp DESC
    `;

    // Map results to ensure proper Date objects
    return result.map((item) => ({
      id: item.id,
      accountId: item.accountId,
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      timestamp: item.timestamp instanceof Date ? item.timestamp : new Date(item.timestamp),
      createdAt: item.createdAt instanceof Date ? item.createdAt : new Date(item.createdAt),
      updatedAt: item.updatedAt instanceof Date ? item.updatedAt : new Date(item.updatedAt),
    }));
  }
}


