import { type NextFunction, type Request, type Response } from 'express'
import { AccountMongoRepository } from '../../infra/db/mongodb/account/account-mongo-repository'

export const auth = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  if (req.headers.authorization === undefined) {
    console.log('Tentativa de acessar endpoint sem enviar token')
    return res.status(401).json({ msg: 'Token inexistente' })
  }

  const accessToken = req.headers.authorization.split(' ')[1]
  const accountMongoRepository = new AccountMongoRepository()
  const accountData = await accountMongoRepository.loadByAccessToken(accessToken)

  if (accountData === null || accountData === undefined) {
    return res.status(401).json({ msg: 'Token inválido' })
  } else {
    req.params.accountName = accountData.name
    req.params.accountEmail = accountData.email
    req.params.accountId = accountData.id
    req.params.accountAccessToken = accessToken
  }

  next()
}
