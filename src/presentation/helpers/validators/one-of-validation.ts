import { InvalidParamError } from "../../errors/invalid-param-error";
import { type Validation } from "../../protocols/validation";

export class OneOfValidation implements Validation {
  constructor(
    private readonly fieldName: string,
    private readonly allowedValues: readonly string[]
  ) {}

  validate(input: any): Error | null {
    if (!Object.prototype.hasOwnProperty.call(input, this.fieldName)) {
      return null;
    }
    const value = input[this.fieldName];
    if (!this.allowedValues.includes(String(value))) {
      return new InvalidParamError(this.fieldName);
    }
    return null;
  }
}
