import { CreateContract } from '../../../domain/usecases/create-contract'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { badRequest, ok, serverError } from '../../helpers/http/http-helper'

export class CreateContractController implements Controller {
  constructor (private readonly createContract: CreateContract) { }
  
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contractData = httpRequest.body
      if (!contractData) {
        return badRequest(new Error('No contract data'))
      }
      const contract = await this.createContract.create(contractData)
      return ok ({contract})
    }
    catch (error) {
      if (error instanceof Error && (error.message === 'Invalid contract data' || error.message === 'Plan not found')) {
        return badRequest(error)
      } else {
        return serverError(error as Error)
      }
    }
  }
} 