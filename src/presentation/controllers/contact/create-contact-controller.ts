import { type Controller, type HttpRequest, type HttpResponse } from '../../protocols'
import { badRequest, ok, serverError } from '../../helpers/http/http-helper'
import { CreateContact } from '../../../domain/usecases/create-contact'

export class CreateContactController implements Controller {
  constructor (private readonly createContact: CreateContact) { }
  
  async handle (httpRequest: HttpRequest): Promise<HttpResponse> {
    return ok({ message: 'Not implemented' })
  }
} 