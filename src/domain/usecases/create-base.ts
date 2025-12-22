import { type BaseModel } from "../models/contract";

export interface CreateBaseModel {
  name: string;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  zipCode?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  contractId: string;
}

export interface CreateBase {
  create(base: CreateBaseModel): Promise<BaseModel>;
}

