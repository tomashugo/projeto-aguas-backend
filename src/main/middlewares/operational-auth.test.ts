import { Request, Response, NextFunction } from "express";
import { operationalAuth } from "./operational-auth";
import { UserType } from "../../domain/models/user-type";

const makeFakeRequest = (
  overrides: Partial<Request> = {}
): Partial<Request> => ({
  params: {
    userType: UserType.ADMIN,
  },
  ...overrides,
});

const makeFakeResponse = (): Partial<Response> => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const makeNextFunction = (): NextFunction => jest.fn();

describe("Operational Auth Middleware", () => {
  describe("Acesso de Usuário Operacional", () => {
    test("Deve permitir acesso quando userType é OPERATIONAL", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.OPERATIONAL },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Deve chamar next() sem argumentos para usuário OPERATIONAL", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.OPERATIONAL },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe("Bloqueio de Usuário Não Operacional", () => {
    test("Deve retornar 403 quando userType é ADMIN", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.ADMIN },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Acesso negado. Apenas usuários operacionais podem acessar este recurso.",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType está indefinido", async () => {
      const req = makeFakeRequest({
        params: {},
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é string vazia", async () => {
      const req = makeFakeRequest({
        params: { userType: "" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é valor inválido", async () => {
      const req = makeFakeRequest({
        params: { userType: "INVALID_TYPE" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Casos Sensíveis a Maiúsculas/Minúsculas", () => {
    test("Deve retornar 403 quando userType é 'operational' em minúsculas", async () => {
      const req = makeFakeRequest({
        params: { userType: "operational" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é 'Operational' com case misto", async () => {
      const req = makeFakeRequest({
        params: { userType: "Operational" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Regra de Acesso - Operacional só acessa /api/app/*", () => {
    test("Usuário OPERATIONAL deve ter acesso permitido pelo middleware", async () => {
      // Este teste valida que o middleware operationalAuth permite
      // usuários OPERATIONAL acessarem as rotas do app
      const req = makeFakeRequest({
        params: {
          userType: UserType.OPERATIONAL,
          userContractId: "contract_123",
          root: "false",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test("Usuário ADMIN não deve ter acesso às rotas operacionais via operationalAuth", async () => {
      // Este teste valida que usuários ADMIN são bloqueados
      // quando tentam acessar rotas protegidas por operationalAuth
      const req = makeFakeRequest({
        params: {
          userType: UserType.ADMIN,
          userContractId: "contract_123",
          root: "false",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Usuário ROOT com userType ADMIN não deve ter acesso às rotas operacionais", async () => {
      // Mesmo sendo root, se o userType não é OPERATIONAL, deve ser bloqueado
      const req = makeFakeRequest({
        params: {
          userType: UserType.ADMIN,
          root: "true",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await operationalAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});







