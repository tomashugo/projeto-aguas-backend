import {
  type CreateLocationAlarm,
  type CreateLocationAlarmModel,
} from "../../../domain/usecases/create-location-alarm";
import { type LocationAlarmModel } from "../../../domain/models/location-alarm";
import { type CreateLocationAlarmRepository } from "../../protocols/db/location-alarm/create-location-alarm-repository";
import { type FindActiveAlarmByAccountAndTypeRepository } from "../../protocols/db/location-alarm/find-active-alarm-by-account-and-type-repository";
import { type UpdateLocationAlarmRepository } from "../../protocols/db/location-alarm/update-location-alarm-repository";

export class DbCreateLocationAlarm implements CreateLocationAlarm {
  constructor(
    private readonly createLocationAlarmRepository: CreateLocationAlarmRepository,
    private readonly findActiveAlarmByAccountAndTypeRepository: FindActiveAlarmByAccountAndTypeRepository,
    private readonly updateLocationAlarmRepository: UpdateLocationAlarmRepository
  ) {}

  async create(
    locationAlarmData: CreateLocationAlarmModel
  ): Promise<LocationAlarmModel> {
    // Verifica se existe alarme ativo do mesmo tipo para o mesmo accountId
    const existingAlarm =
      await this.findActiveAlarmByAccountAndTypeRepository.findActiveByAccountAndType(
        locationAlarmData.accountId,
        locationAlarmData.type
      );

    if (existingAlarm) {
      // Atualiza o alarme existente preservando isRead
      const updatedAlarm: LocationAlarmModel = {
        ...existingAlarm,
        ...locationAlarmData,
        id: existingAlarm.id,
        isRead: existingAlarm.isRead, // Preserva isRead original
        createdAt: existingAlarm.createdAt, // Preserva createdAt
        endedAt: existingAlarm.endedAt, // Preserva endedAt (null se ativo)
      };
      return await this.updateLocationAlarmRepository.update(updatedAlarm);
    }

    // Cria novo registro
    return await this.createLocationAlarmRepository.create(locationAlarmData);
  }
}

