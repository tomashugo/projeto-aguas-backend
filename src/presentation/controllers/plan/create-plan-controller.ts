import { CreatePlan } from '../../../domain/usecases/create-plan'
import { badRequest, ok, serverError } from '../../helpers/http/http-helper'
import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'

export class CreatePlanController implements Controller {
  constructor (private readonly createPlan: CreatePlan) { }

  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name } = httpRequest.body
      const plan = await this.createPlan.create({ name })
      return ok(plan)
    } catch (error) {
      if (error instanceof Error && (error.message === 'Plan name already in use')) {
        return badRequest(error)
      }
      return serverError(error as Error)
    }    
  }
} 