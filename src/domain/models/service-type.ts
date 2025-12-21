export interface ServiceTypeModel {
  id: string;
  name: string;
  estimatedTimeMin: number | null;
  estimatedCost: number | null;
  estimatedMaterial: string | null;
  estimatedReturnSuccess: number | null;
  estimatedReturnFailure: number | null;
  priority: number;
  contractId: string;
  skillId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
