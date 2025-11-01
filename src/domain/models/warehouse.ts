export interface WarehouseModel {
  id: string;
  name: string;
  address: string | null;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
}
