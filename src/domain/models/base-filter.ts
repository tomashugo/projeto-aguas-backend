export interface BaseFilterLatLng {
  lat: number
  lng: number
}

export interface FilterClientModel {
  NUM_LIGACAO: number
  lat: number
  lng: number
}

export interface BaseFilterModel {
  filterId: string
  vertex: BaseFilterLatLng[]
  clients: FilterClientModel[]
  roteiro?: FilterClientModel[]
}
