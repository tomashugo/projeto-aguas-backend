import { type NextFunction, type Request, type Response } from "express";
import { UserType } from "../../domain/models/user-type";

export const adminOrRootAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const { root, userType } = req.params;

  if (root === "true" || userType === UserType.ADMIN) {
    return next();
  }

  return res.status(403).json({
    msg: "Acesso negado. Apenas usuários root ou administrativos podem acessar este recurso.",
  });
};
