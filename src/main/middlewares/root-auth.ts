import { type NextFunction, type Request, type Response } from "express";

export const rootAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const isRoot = req.params.root === "true";

  if (!isRoot) {
    return res
      .status(403)
      .json({
        msg: "Acesso negado. Apenas usuários root podem acessar este recurso.",
      });
  }

  next();
};
