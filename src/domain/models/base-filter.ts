export interface BaseFilterLatLng {
  lat: number
  lng: number
}

export interface FilterClientModel {
  num_ligacao: number
  lat: number
  lng: number
}

export interface BaseFilterModel {
  filterId: string
  vertex: BaseFilterLatLng[]
  clients: FilterClientModel[]
}
