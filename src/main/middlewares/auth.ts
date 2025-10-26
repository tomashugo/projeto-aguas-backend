import { type NextFunction, type Request, type Response } from "express";
import { AccountPostgresqlRepository } from "../../infra/db/postgresql/account/account-postgresql-repository";
import jwt from "jsonwebtoken";
import env from "../config/env";

export const auth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const h = req.headers.authorization;

  //if (req.headers.authorization === undefined) {
  //  return res.status(401).json({ msg: 'Token inexistente' })
  //}

  if (!h?.startsWith("Bearer "))
    return res.status(401).json({ msg: "Token ausente ou mal formado" });

  //const accessToken = req.headers.authorization.split(' ')[1]
  const accessToken = h.slice(7);

  try {
    const payload = jwt.verify(accessToken, env.jwtSecret) as {
      id: string;
      tokenVersion: number;
      iat: number;
      exp: number;
    };
    req.params.accountId = payload.id;
  } catch {
    return res.status(401).json({ msg: "Token inválido/expirado" });
  }

  const accountPostgresqlRepository = new AccountPostgresqlRepository();
  // const accountData = await accountPostgresqlRepository.loadByAccessToken(accessToken)
  const accountData = await accountPostgresqlRepository.loadById(
    req.params.accountId
  );

  if (accountData === null || accountData === undefined) {
    return res.status(401).json({ msg: "Token inválido" });
  } else {
    req.params.accountName = accountData.name;
    req.params.accountEmail = accountData.email;
    req.params.accountId = accountData.id;
    req.params.accountAccessToken = accessToken;
    req.params.userContractId = accountData.contractId || ""; // Changed from contractId
    req.params.root = accountData.root.toString();
    req.params.userType = accountData.userType;
  }

  next();
};
