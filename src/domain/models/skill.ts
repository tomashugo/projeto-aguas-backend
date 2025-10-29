export interface SkillModel {
  id: string;
  name: string;
  contractId: string;
  monthlyCost: number | null;
  createdAt: Date;
  updatedAt: Date;
}
