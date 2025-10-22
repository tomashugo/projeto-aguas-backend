import { type NextFunction, type Request, type Response } from "express";

export const rootAuth = (req: Request, res: Response, next: NextFunction) => {
  const { root } = req.params;

  // Apenas usuários root podem acessar
  if (root !== 'true') {
    return res.status(403).json({ 
      error: "Access denied: Only root users can access this resource" 
    });
  }

  return next();
};
