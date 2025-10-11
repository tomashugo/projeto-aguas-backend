import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { badRequest, ok, serverError } from '../../helpers/http/http-helper'
import { CreateContactType } from '../../../domain/usecases/create-contact-type'

export class CreateContactTypeController implements Controller {
  constructor (private readonly createContactType: CreateContactType) { }
  
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    const { type } = httpRequest.body

    try {
      const contactType = await this.createContactType.create({ type })
      return ok({ contactType })
    }
    catch (error) {
      if (error instanceof Error && (error.message === 'Invalid contact type data' || error.message === 'Contact type already exists')) {
        return badRequest(error)
      }
      return serverError(error as Error)
    }    
  }
} 