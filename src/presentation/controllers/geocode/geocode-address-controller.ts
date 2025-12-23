import { badRequest, notFound, ok, serverError } from "../../helpers/http/http-helper";
import { type GeocodeAddress } from "../../../domain/usecases/geocode-address";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { type Validation } from "../../protocols/validation";

export class GeocodeAddressController implements Controller {
  constructor(
    private readonly geocodeAddress: GeocodeAddress,
    private readonly validation: Validation
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const validationError = this.validation.validate(httpRequest.body);
      if (validationError) {
        return badRequest(validationError);
      }

      const {
        logradouro,
        numero,
        complemento,
        bairro,
        cep,
        cidade,
        estado,
      } = httpRequest.body;

      const result = await this.geocodeAddress.geocode({
        logradouro,
        numero,
        complemento,
        bairro,
        cep,
        cidade,
        estado,
      });

      return ok(result);
    } catch (error) {
      const errorMessage = (error as Error).message;
      if (errorMessage.includes("não encontrado")) {
        return notFound(error as Error);
      }
      return serverError(error as Error);
    }
  }
}

