import { badRequest, ok, serverError } from "../../helpers/http/http-helper";

import { type AddUploadedFile } from "../../../domain/usecases/add-upload";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { type Validation } from "../../protocols/validation";

export class UploadController implements Controller {
  constructor(
    private readonly addUploadedFile: AddUploadedFile,
    private readonly validation: Validation
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const error = this.validation.validate(httpRequest);
      if (error) {
        return badRequest(error);
      }

      const { accountName } = httpRequest.params;
      const { contractId, origin, fieldMappings } = httpRequest.body || {};

      // Parse fieldMappings if it's a string (JSON)
      let parsedFieldMappings = fieldMappings;
      if (typeof fieldMappings === "string") {
        try {
          parsedFieldMappings = JSON.parse(fieldMappings);
        } catch (error) {
          console.warn("Failed to parse fieldMappings:", error);
        }
      }

      const upload = await this.addUploadedFile.add({
        createdBy: accountName,
        status: "waiting",
        createdAt: new Date(),
        contractId,
        origin,
        fieldMappings: parsedFieldMappings,
        ...httpRequest.file,
      });

      return ok({ upload });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
