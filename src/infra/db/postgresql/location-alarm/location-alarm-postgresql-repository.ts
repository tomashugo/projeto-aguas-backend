import { prisma } from "../helpers/prisma-client";
import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";
import { type CreateLocationAlarmModel } from "../../../../domain/usecases/create-location-alarm";
import {
  type ListLocationAlarmFilters,
  type ListLocationAlarmResult,
} from "../../../../domain/usecases/list-location-alarm";
import { type CreateLocationAlarmRepository } from "../../../../data/protocols/db/location-alarm/create-location-alarm-repository";
import { type ListLocationAlarmRepository } from "../../../../data/protocols/db/location-alarm/list-location-alarm-repository";
import { type LoadLocationAlarmRepository } from "../../../../data/protocols/db/location-alarm/load-location-alarm-repository";
import { type EndLocationAlarmRepository } from "../../../../data/protocols/db/location-alarm/end-location-alarm-repository";
import { type UpdateLocationAlarmReadStatusRepository } from "../../../../data/protocols/db/location-alarm/update-location-alarm-read-status-repository";
import { type CountActiveUnreadLocationAlarmsRepository } from "../../../../data/protocols/db/location-alarm/count-active-unread-location-alarms-repository";
import { type FindActiveAlarmByAccountAndTypeRepository } from "../../../../data/protocols/db/location-alarm/find-active-alarm-by-account-and-type-repository";
import { type UpdateLocationAlarmRepository } from "../../../../data/protocols/db/location-alarm/update-location-alarm-repository";

export class LocationAlarmPostgresqlRepository
  implements
    CreateLocationAlarmRepository,
    ListLocationAlarmRepository,
    LoadLocationAlarmRepository,
    EndLocationAlarmRepository,
    UpdateLocationAlarmReadStatusRepository,
    CountActiveUnreadLocationAlarmsRepository,
    FindActiveAlarmByAccountAndTypeRepository,
    UpdateLocationAlarmRepository
{
  async create(
    locationAlarm: CreateLocationAlarmModel
  ): Promise<LocationAlarmModel> {
    // Validações
    if (!locationAlarm.accountId) {
      throw new Error("accountId é obrigatório");
    }

    if (!locationAlarm.type) {
      throw new Error("type é obrigatório");
    }

    const validTypes = ["no_location", "outdated_location", "off_route"];
    if (!validTypes.includes(locationAlarm.type)) {
      throw new Error(
        `type deve ser um dos valores: ${validTypes.join(", ")}`
      );
    }

    if (!locationAlarm.startedAt) {
      throw new Error("startedAt é obrigatório");
    }

    // Validação de campos condicionais
    if (
      locationAlarm.type === "outdated_location" &&
      locationAlarm.minDistanceFromRoutesKm !== undefined &&
      locationAlarm.minDistanceFromRoutesKm !== null
    ) {
      throw new Error(
        "minDistanceFromRoutesKm não é permitido para tipo outdated_location"
      );
    }

    if (
      locationAlarm.type === "off_route" &&
      locationAlarm.minutesSinceLastUpdate !== undefined &&
      locationAlarm.minutesSinceLastUpdate !== null
    ) {
      throw new Error(
        "minutesSinceLastUpdate não é permitido para tipo off_route"
      );
    }

    // Validação de endedAt
    if (locationAlarm.endedAt && locationAlarm.endedAt < locationAlarm.startedAt) {
      throw new Error("endedAt deve ser posterior a startedAt");
    }

    const result = await prisma.locationAlarm.create({
      data: {
        accountId: locationAlarm.accountId,
        operatorName: locationAlarm.operatorName,
        basketIds: locationAlarm.basketIds,
        teamNames: locationAlarm.teamNames,
        type: locationAlarm.type,
        message: locationAlarm.message,
        startedAt: locationAlarm.startedAt,
        endedAt: locationAlarm.endedAt ?? null,
        isRead: locationAlarm.isRead ?? false,
        minutesSinceLastUpdate:
          locationAlarm.type === "outdated_location"
            ? locationAlarm.minutesSinceLastUpdate ?? null
            : null,
        minDistanceFromRoutesKm:
          locationAlarm.type === "off_route"
            ? locationAlarm.minDistanceFromRoutesKm ?? null
            : null,
        contractId: locationAlarm.contractId ?? null,
      },
    });

    return result as LocationAlarmModel;
  }

  async list(filters?: ListLocationAlarmFilters): Promise<ListLocationAlarmResult> {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 50;
    const skip = (page - 1) * limit;

    // Construir where clause
    const where: any = {};

    if (filters?.contractId) {
      where.contractId = filters.contractId;
    }

    if (filters?.accountId) {
      where.accountId = filters.accountId;
    }

    if (filters?.type) {
      where.type = filters.type;
    }

    if (filters?.isRead !== undefined) {
      where.isRead = filters.isRead;
    }

    if (filters?.active !== undefined) {
      if (filters.active) {
        where.endedAt = null;
      } else {
        where.endedAt = { not: null };
      }
    }

    if (filters?.startDate || filters?.endDate) {
      where.startedAt = {};
      if (filters.startDate) {
        where.startedAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.startedAt.lte = filters.endDate;
      }
    }

    // Contar total
    const total = await prisma.locationAlarm.count({ where });

    // Buscar alarmes
    const alarms = await prisma.locationAlarm.findMany({
      where,
      skip,
      take: limit,
      orderBy: { startedAt: "desc" },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      alarms: alarms as LocationAlarmModel[],
      total,
      page,
      limit,
      totalPages,
    };
  }

  async load(id: string): Promise<LocationAlarmModel | null> {
    const result = await prisma.locationAlarm.findUnique({
      where: { id },
    });
    return result as LocationAlarmModel | null;
  }

  async end(id: string, endedAt: Date): Promise<LocationAlarmModel | null> {
    const existingAlarm = await prisma.locationAlarm.findUnique({
      where: { id },
    });

    if (!existingAlarm) {
      return null;
    }

    // Validação: endedAt deve ser posterior a startedAt
    if (endedAt < existingAlarm.startedAt) {
      throw new Error("endedAt deve ser posterior a startedAt");
    }

    const result = await prisma.locationAlarm.update({
      where: { id },
      data: { endedAt },
    });
    return result as LocationAlarmModel;
  }

  async updateReadStatus(
    id: string,
    isRead: boolean
  ): Promise<LocationAlarmModel | null> {
    const existingAlarm = await prisma.locationAlarm.findUnique({
      where: { id },
    });

    if (!existingAlarm) {
      return null;
    }

    const result = await prisma.locationAlarm.update({
      where: { id },
      data: { isRead },
    });
    return result as LocationAlarmModel;
  }

  async count(contractId?: string): Promise<number> {
    const where: any = {
      endedAt: null, // Apenas ativos
      isRead: false, // Apenas não lidos
    };

    if (contractId) {
      where.contractId = contractId;
    }

    return await prisma.locationAlarm.count({ where });
  }

  async findActiveByAccountAndType(
    accountId: string,
    type: "no_location" | "outdated_location" | "off_route"
  ): Promise<LocationAlarmModel | null> {
    const result = await prisma.locationAlarm.findFirst({
      where: {
        accountId,
        type,
        endedAt: null, // Apenas ativos
      },
    });
    return result as LocationAlarmModel | null;
  }

  async update(locationAlarm: LocationAlarmModel): Promise<LocationAlarmModel> {
    if (!locationAlarm.id) {
      throw new Error("LocationAlarm ID is required");
    }

    // Validações
    if (!locationAlarm.accountId) {
      throw new Error("accountId é obrigatório");
    }

    if (!locationAlarm.type) {
      throw new Error("type é obrigatório");
    }

    const validTypes = ["no_location", "outdated_location", "off_route"];
    if (!validTypes.includes(locationAlarm.type)) {
      throw new Error(
        `type deve ser um dos valores: ${validTypes.join(", ")}`
      );
    }

    if (!locationAlarm.startedAt) {
      throw new Error("startedAt é obrigatório");
    }

    // Validação de endedAt
    if (
      locationAlarm.endedAt &&
      locationAlarm.endedAt < locationAlarm.startedAt
    ) {
      throw new Error("endedAt deve ser posterior a startedAt");
    }

    // Validação de campos condicionais
    if (
      locationAlarm.type === "outdated_location" &&
      locationAlarm.minDistanceFromRoutesKm !== undefined &&
      locationAlarm.minDistanceFromRoutesKm !== null
    ) {
      throw new Error(
        "minDistanceFromRoutesKm não é permitido para tipo outdated_location"
      );
    }

    if (
      locationAlarm.type === "off_route" &&
      locationAlarm.minutesSinceLastUpdate !== undefined &&
      locationAlarm.minutesSinceLastUpdate !== null
    ) {
      throw new Error(
        "minutesSinceLastUpdate não é permitido para tipo off_route"
      );
    }

    const { id, createdAt, updatedAt, ...updateData } = locationAlarm;

    const result = await prisma.locationAlarm.update({
      where: { id },
      data: {
        accountId: updateData.accountId,
        operatorName: updateData.operatorName,
        basketIds: updateData.basketIds,
        teamNames: updateData.teamNames,
        type: updateData.type,
        message: updateData.message,
        startedAt: updateData.startedAt,
        endedAt: updateData.endedAt ?? null,
        isRead: updateData.isRead,
        minutesSinceLastUpdate:
          updateData.type === "outdated_location"
            ? updateData.minutesSinceLastUpdate ?? null
            : null,
        minDistanceFromRoutesKm:
          updateData.type === "off_route"
            ? updateData.minDistanceFromRoutesKm ?? null
            : null,
        contractId: updateData.contractId ?? null,
      },
    });
    return result as LocationAlarmModel;
  }
}

