export interface GeocodeAddressModel {
  logradouro: string;
  numero: string;
  complemento?: string | null;
  bairro: string;
  cep: string;
  cidade: string;
  estado: string;
}

export interface GeocodeAddressResult {
  latitude: number;
  longitude: number;
}

export interface GeocodeAddress {
  geocode(model: GeocodeAddressModel): Promise<GeocodeAddressResult>;
}

