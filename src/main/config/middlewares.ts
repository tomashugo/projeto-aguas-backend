import { type Express } from 'express'
import { cors, myBodyParser, myUrlEncoded } from '../middlewares'

export default (app: Express): void => {
  app.use(cors)
  app.use(myBodyParser)
  // app.use(contentType)
  app.use(myUrlEncoded)
}
