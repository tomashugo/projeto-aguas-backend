import { BusinessPartnerModel } from "./business-partner";

export interface ConsumerUnitModel {
  id: string;
  installation: string;
  address: string | null;
  cep: string | null;
  latitude: number | null;
  longitude: number | null;
  meter: string | null;
  contractId: string;
  partnerId: string | null;
  businessPartner: BusinessPartnerModel;
  createdAt: Date;
  updatedAt: Date;
}
