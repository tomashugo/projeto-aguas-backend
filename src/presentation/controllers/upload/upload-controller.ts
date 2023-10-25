// import { badRequest, ok, serverError, unauthorized } from '../../helpers/http/http-helper'
// import { Controller, HttpRequest, HttpResponse } from '../../protocols'

// export class UploadController implements Controller {
//   async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
//     try {
//       console(httpRequest.body)
//       if (error) {
//         return badRequest(error)
//       }
//       const {email, password} = httpRequest.body
//       const accessToken = await this.authentication.auth({email, password})
//       if (!accessToken) {
//         return unauthorized()
//       }
//       return ok({accessToken})
//     } catch (error) {
//       return serverError(error)
//     }
//   }
// }