import { type ConsumerUnitModel } from "../models/consumer-unit";

export interface CreateConsumerUnitModel {
  installation: string;
  address?: string | null;
  cep?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  meter?: string | null;
  contractId: string;
  partnerId?: string | null;
}

export interface CreateConsumerUnit {
  create(consumerUnit: CreateConsumerUnitModel): Promise<ConsumerUnitModel>;
}
