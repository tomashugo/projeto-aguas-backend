export interface ContractModel {
  id: string | null;
  number: string | null;
  contractor: string | null;
  cnpj: string | null;
  cpf: string | null;
  alias: string | null;
  startValidity: Date | null;
  endValidity: Date | null;
  statusText: string | null;
  planId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}
