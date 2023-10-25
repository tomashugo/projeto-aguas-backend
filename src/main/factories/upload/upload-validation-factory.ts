import { RequiredFieldValidation } from '../../../presentation/helpers/validators/required-field-validation'
import { ValidationComposite } from '../../../presentation/helpers/validators/validation-composite'

import { type Validation } from '../../../presentation/protocols/validation'

export const makeUploadValidation = (): ValidationComposite => {
  const validations: Validation[] = []
  validations.push(new RequiredFieldValidation('file'))
  return new ValidationComposite(validations)
}
