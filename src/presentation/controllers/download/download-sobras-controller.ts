import Excel from 'exceljs'
import path from 'path'

import { type LoadBaseFilterById } from '../../../domain/usecases/load-base-filter-by-id'
import { badRequest, download, serverError, unauthorized } from '../../helpers/http/http-helper'

import env from '../../../main/config/env'

import { InvalidParamError } from '../../errors/invalid-param-error'

import { type LoadAccountByAccessToken } from '../../../domain/usecases/load-account-by-access-token'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class DownloadSobrasController implements Controller {
  constructor (
    private readonly loadBaseFilterById: LoadBaseFilterById,
    private readonly loadAccountByAccessToken: LoadAccountByAccessToken
  ) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, accessToken } = httpRequest.params

      const user = await this.loadAccountByAccessToken.loadByAccessToken(accessToken)
      if (user === null) {
        return unauthorized()
      }

      const baseFilter = await this.loadBaseFilterById.load(id)
      const clients = baseFilter?.clients
      const filter = baseFilter?.roteiro?.map((item: any) => item.num_ligacao)
      const filteredClients = clients?.filter((item) => !filter?.includes(item.NUM_LIGACAO))

      const workbook = new Excel.Workbook()
      const worksheet = workbook.addWorksheet('Dados')

      if (filteredClients !== undefined) {
        const columnsNames = Object.getOwnPropertyNames(filteredClients[0])
        const columns = columnsNames.map((item) => ({ key: item, header: item }))

        worksheet.columns = columns

        filteredClients?.forEach((item) => {
          worksheet.addRow(item)
        })

        const exportPath = path.resolve(`${env.fullPath}/sobras`, `sobras-${id}.xlsx`)
        await workbook.xlsx.writeFile(exportPath)
        return download(exportPath)
      } else {
        return badRequest(new InvalidParamError('id'))
      }
    } catch (error) {
      return serverError(error as Error)
    }
  }
}
