import { Request, Response, NextFunction } from "express";
import { adminAuth } from "./admin-auth";
import { UserType } from "../../domain/models/user-type";

const makeFakeRequest = (
  overrides: Partial<Request> = {}
): Partial<Request> => ({
  params: {
    userType: UserType.OPERATIONAL,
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

describe("Admin Auth Middleware", () => {
  describe("Acesso de Usuário Admin", () => {
    test("Deve permitir acesso quando userType é ADMIN", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.ADMIN },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Deve chamar next() sem argumentos para usuário ADMIN", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.ADMIN },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe("Bloqueio de Usuário Não Admin", () => {
    test("Deve retornar 403 quando userType é OPERATIONAL", async () => {
      const req = makeFakeRequest({
        params: { userType: UserType.OPERATIONAL },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Acesso negado. Apenas usuários administrativos podem acessar este recurso.",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType está indefinido", async () => {
      const req = makeFakeRequest({
        params: {},
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é string vazia", async () => {
      const req = makeFakeRequest({
        params: { userType: "" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é valor inválido", async () => {
      const req = makeFakeRequest({
        params: { userType: "INVALID_TYPE" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Casos Sensíveis a Maiúsculas/Minúsculas", () => {
    test("Deve retornar 403 quando userType é 'admin' em minúsculas", async () => {
      const req = makeFakeRequest({
        params: { userType: "admin" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando userType é 'Admin' com case misto", async () => {
      const req = makeFakeRequest({
        params: { userType: "Admin" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Cenário de Autorização - Admin vs Operacional", () => {
    test("Usuário OPERATIONAL não deve acessar endpoints administrativos", async () => {
      const req = makeFakeRequest({
        params: {
          userType: UserType.OPERATIONAL,
          userContractId: "contract_123",
          root: "false",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Usuário ADMIN deve poder acessar endpoints administrativos", async () => {
      const req = makeFakeRequest({
        params: {
          userType: UserType.ADMIN,
          userContractId: "contract_123",
          root: "false",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminAuth(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});







