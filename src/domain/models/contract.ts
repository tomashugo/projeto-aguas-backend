export interface BaseModel {
  id: string;
  name: string;
  street: string | null;
  number: string | null;
  complement: string | null;
  zipCode: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  contractId: string;
  createdAt: Date;
  updatedAt: Date;
}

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
  bases?: BaseModel[];
}
