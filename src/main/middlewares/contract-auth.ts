import { type NextFunction, type Request, type Response } from "express";

export const contractAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const { root, targetContractId, userContractId, filterContractId } =
    req.params;

  // Use userContractId from auth instead of targetContractId from URL
  const userContract = userContractId || targetContractId;

  // Root users: acesso total, não altera filterContractId
  if (root === "true") {
    console.log("🔑 Root user detected - full access granted");
    return next();
  }

  // Usuários normais: apenas seu contrato
  // Se já existe filterContractId (da URL), verifica se é do usuário
  if (filterContractId && filterContractId !== userContract) {
    return res.status(403).json({
      msg: "Você não tem permissão para acessar este contrato",
    });
  }

  // Se não tem filterContractId, usa o contractId do usuário
  if (!filterContractId) {
    if (!userContract || userContract === "") {
      return res.status(403).json({
        msg: "Usuário não possui contrato vinculado",
      });
    }
    req.params.filterContractId = userContract;
    console.log(`🔒 User contract access: ${userContract}`);
  }

  next();
};
