export interface VertexModel {
  type: string
  coordinates: any[]
}

export interface FilterClientModel {
  num_ligacao: number
  lat: number
  lng: number
}

export interface BaseFilterModel {
  filterId: string
  vertex: VertexModel
  clients: FilterClientModel[]
}
