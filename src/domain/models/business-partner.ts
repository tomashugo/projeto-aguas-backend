export interface BusinessPartnerModel {
  id: string | null;
  name: string;
  cpf: string | null;
  cnpj: string | null;
  birthDate: Date | null;
  address: string | null;
  cep: string | null;
  email: string | null;
  phone: string | null;
  contractId: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}
