import { type NextFunction, type Request, type Response } from "express";

export const contractAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const { root, contractId } = req.params;

  // Root users: acesso total (não define filterContractId)
  if (root === 'true') {
    console.log('🔑 Root user detected - full access granted');
    return next();
  }

  // Usuários normais: apenas seu contrato
  if (!contractId || contractId === '') {
    return res.status(403).json({ 
      msg: "Usuário não possui contrato vinculado" 
    });
  }

  // Define o contractId para filtro nos controllers
  req.params.filterContractId = contractId;
  console.log(`🔒 User contract access: ${contractId}`);
  
  next();
};
