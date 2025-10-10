import { CreatePlan } from '../../../domain/usecases/create-plan'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class CreatePlanController implements Controller {
  constructor (private readonly createPlan: CreatePlan) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    // TODO
    return new Promise((resolve) => resolve({ statusCode: 200, body: 'ok' }))
  }
} 