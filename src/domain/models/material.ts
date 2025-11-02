export interface MaterialModel {
  id: string;
  name: string;
  description: string | null;
  unit: string | null;
  contractId: string;
  contract?: {
    id: string;
    number: string;
    contractor: string | null;
  };
  createdAt: Date;
  updatedAt: Date;
}
