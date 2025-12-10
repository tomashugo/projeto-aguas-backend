export interface WarehouseModel {
  id: string;
  name: string;
  address: string | null;
  contractId: string;
  contract?: {
    id: string;
    number: string;
    contractor: string | null;
  };
  createdAt: Date;
  updatedAt: Date;
}
