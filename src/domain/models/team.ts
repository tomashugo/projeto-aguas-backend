export interface TeamModel {
  id: string;
  identifier: string;
  carPlate: string | null;
  skillId: string | null;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
}
