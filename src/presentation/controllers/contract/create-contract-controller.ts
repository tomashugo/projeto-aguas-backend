import { CreateContract } from '../../../domain/usecases/create-contract'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class CreateContractController implements Controller {
  constructor (private readonly createContract: CreateContract) { }
  
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    // TODO
    return new Promise((resolve) => resolve({ statusCode: 200, body: 'ok' }))
  }
} 