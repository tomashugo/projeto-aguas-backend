export interface ServiceTypeModel {
  id: string;
  name: string;
  estimatedTimeMin: number | null;
  estimatedCost: number | null;
  estimatedMaterial: string | null;
  contractId: string;
  skillId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
