import { CompareFieldsValidation } from "../../../presentation/helpers/validators/compare-fields-validation";
import { EmailValidation } from "../../../presentation/helpers/validators/email-validation";
import { RequiredFieldValidation } from "../../../presentation/helpers/validators/required-field-validation";
import { ValidationComposite } from "../../../presentation/helpers/validators/validation-composite";
import { EmailValidatorAdapter } from "../../adapters/validators/email-validator-adapter";
import { OneOfValidation } from "../../../presentation/helpers/validators/one-of-validation";
import { UserType } from "../../../domain/models/user-type";

import { type Validation } from "../../../presentation/protocols/validation";

export const makeSignUpValidation = (): ValidationComposite => {
  const validations: Validation[] = [];
  for (const field of ["name", "email", "password", "passwordConfirmation"]) {
    validations.push(new RequiredFieldValidation(field));
  }
  validations.push(
    new CompareFieldsValidation("password", "passwordConfirmation")
  );
  validations.push(new EmailValidation("email", new EmailValidatorAdapter()));
  validations.push(
    new OneOfValidation("userType", [UserType.ADMIN, UserType.OPERATIONAL])
  );
  return new ValidationComposite(validations);
};
