import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListBase } from "../../../domain/usecases/list-base";

export class ListBaseController implements Controller {
  constructor(private readonly listBase: ListBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contractId = httpRequest.params?.contractId as string | undefined;
      
      if (!contractId || contractId.trim() === "") {
        return {
          statusCode: 400,
          body: { error: "contractId is required" },
        };
      }

      const bases = await this.listBase.list(contractId.trim());
      return ok({ bases });
    } catch (error) {
      console.error("Error in ListBaseController:", error);
      return serverError(error as Error);
    }
  }
}

