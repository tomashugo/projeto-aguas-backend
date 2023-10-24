import { AsyncValidation } from '../../protocols/async-validation'

export class AsyncValidationComposite implements AsyncValidation {
  constructor (private readonly validations: AsyncValidation[]) { }

  async validate (input: any): Promise<Error | null> {
    for (const validation of this.validations) {
      const error = await validation.validate(input)
      if (error) {
        return error
      }
    }
    return null
  }
}
