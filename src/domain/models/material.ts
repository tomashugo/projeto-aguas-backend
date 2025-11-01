export interface MaterialModel {
  id: string;
  name: string;
  description: string | null;
  unit: string | null;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
}

