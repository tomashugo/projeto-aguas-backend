import { badRequest, ok, serverError } from '../../helpers/http/http-helper'

import { type AddFilter } from '../../../domain/usecases/add-filter'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { type Validation } from '../../protocols/validation'

export class FilterController implements Controller {
  constructor (
    private readonly addFilter: AddFilter,
    private readonly validation: Validation
  ) {
  }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const validationError = this.validation.validate(httpRequest.body)
      const { accountName } = httpRequest.params

      if (validationError) {
        return badRequest(validationError)
      }

      const {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        nome_edicao,
        base,
        analytics,
        ativa,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        consumo_fixo,
        cortada,
        gss,
        hidrometrado,
        leitura,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        nao_enviado,
        pendente,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        reambulacao_adrcv,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        reambulacao_vcg,
        retorno,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        dados_coletores,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        lig_ref,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        qt_coletores,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        qt_notas,
        baseOriginalName,
        includeComunidades,
        includeOnlyRede
      } = httpRequest.body

      const filter = await this.addFilter.add({
        nome_edicao,
        base,
        analytics,
        ativa,
        consumo_fixo,
        cortada,
        gss,
        baseOriginalName,
        hidrometrado,
        leitura,
        nao_enviado,
        pendente,
        reambulacao_adrcv,
        reambulacao_vcg,
        retorno,
        roteirizado: false,
        dados_coletores,
        lig_ref,
        qt_coletores,
        qt_notas,
        includeComunidades,
        includeOnlyRede,
        createdAt: new Date(),
        createdBy: accountName
      })
      return ok(filter)
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
