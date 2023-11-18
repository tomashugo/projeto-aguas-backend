import { type FilterModel } from '../models/filter'

export interface AddFilterModel {
  nome_edicao: string
  base: string
  analytics: boolean
  ativa: boolean
  consumo_fixo: boolean
  cortada: boolean
  gss: boolean
  hidrometrado: boolean
  leitura: boolean
  nao_enviado: boolean
  pendente: boolean
  reambulacao_adrcv: boolean
  reambulacao_vcg: boolean
  retorno: boolean
  roteirizado: boolean
  dados_coletores: string
  lig_ref?: string
  qt_coletores: number
  qt_notas: number
  baseOriginalName: string
  includeComunidades: boolean
  includeOnlyRede: boolean
  createdAt: Date
  createdBy: string
}

export interface AddFilter {
  add (account: AddFilterModel): Promise<FilterModel>
}
