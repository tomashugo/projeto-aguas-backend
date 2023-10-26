import { type LoadAccountByEmailRepository } from '../../../data/protocols/db/account/load-account-by-email-repository'
import { AsyncValidationComposite } from '../../../presentation/helpers/validators/async-validation-composite'
import { UserNotExists } from '../../../presentation/helpers/validators/user-not-exists-validation'
import { type AsyncValidation } from '../../../presentation/protocols/async-validation'

export const makeSignUpAsyncValidation = (loadByEmailRepository: LoadAccountByEmailRepository): AsyncValidationComposite => {
  const validations: AsyncValidation[] = []
  validations.push(new UserNotExists('email', loadByEmailRepository))
  return new AsyncValidationComposite(validations)
}
