import { type ListTeam } from "../../../domain/usecases/list-team";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListTeamController implements Controller {
  constructor(private readonly listTeam: ListTeam) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const teams = await this.listTeam.list(filterContractId);

      const serialized = teams.map((team: any) => {
        const base = { ...team };
        if (base.skill) {
          const { name, monthlyCost } = base.skill as {
            name: string;
            monthlyCost?: number | null;
          };
          base.skill =
            monthlyCost === null || monthlyCost === undefined
              ? { name }
              : { name, monthlyCost };
        }
        return base;
      });

      return ok({ teams: serialized });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
