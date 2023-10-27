import { RequiredFieldValidation } from '../../../presentation/helpers/validators/required-field-validation'
import { ValidationComposite } from '../../../presentation/helpers/validators/validation-composite'

import { type Validation } from '../../../presentation/protocols/validation'

export const makeFilterValidation = (): ValidationComposite => {
  const validations: Validation[] = []
  for (const field of [
    'nome_edicao',
    'base',
    'analytics',
    'ativa',
    'consumo_fixo',
    'cortada',
    'gss',
    'hidrometrado',
    'leitura',
    'nao_enviado',
    'pendente',
    'reambulacao_adrcv',
    'reambulacao_vcg',
    'retorno',
    'roteirizado',
    'dados_coletores',
    'qt_coletores',
    'qt_notas'
  ]) {
    console.log(field)
    validations.push(new RequiredFieldValidation(field))
  }
  return new ValidationComposite(validations)
}
