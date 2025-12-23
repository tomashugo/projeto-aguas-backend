import { RequiredFieldValidation } from "../../../presentation/helpers/validators/required-field-validation";
import { ValidationComposite } from "../../../presentation/helpers/validators/validation-composite";
import { type Validation } from "../../../presentation/protocols/validation";

export const makeGeocodeValidation = (): ValidationComposite => {
  const validations: Validation[] = [];
  for (const field of [
    "logradouro",
    "numero",
    "bairro",
    "cidade",
    "estado",
    "cep",
  ]) {
    validations.push(new RequiredFieldValidation(field));
  }
  return new ValidationComposite(validations);
};

