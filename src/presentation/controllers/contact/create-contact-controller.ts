import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { badRequest, ok, serverError } from '../../helpers/http/http-helper'
import { CreateContact } from '../../../domain/usecases/create-contact'

export class CreateContactController implements Controller {
  constructor (private readonly createContact: CreateContact) { }
  
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { ...contactData } = httpRequest.body
      const contact = await this.createContact.create(contactData)
      return ok(contact)
    }
    catch (error) {
      if (error instanceof Error && (error.message === 'Invalid contact data' || error.message === 'Invalid contractId' || error.message === 'Invalid typeId')) {
        return badRequest(error)
      }
      return serverError(error as Error)
    }
  }
} 