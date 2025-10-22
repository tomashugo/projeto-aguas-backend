import { type NextFunction, type Request, type Response } from "express";
import { UserType } from "../../domain/models/user-type";

export const adminAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const userType = req.params.userType;

  if (userType !== UserType.ADMIN) {
    return res.status(403).json({
      msg: "Acesso negado. Apenas usuários administrativos podem acessar este recurso.",
    });
  }

  next();
};
