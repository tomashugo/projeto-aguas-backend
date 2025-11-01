import { type ListWarehouse } from "../../../domain/usecases/list-warehouse";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListWarehouseController implements Controller {
  constructor(private readonly listWarehouse: ListWarehouse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const warehouses = await this.listWarehouse.list(filterContractId);
      return ok({ warehouses });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

