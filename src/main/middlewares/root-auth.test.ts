import { Request, Response, NextFunction } from "express";
import { rootAuth } from "./root-auth";

const makeFakeRequest = (
  overrides: Partial<Request> = {}
): Partial<Request> => ({
  params: {
    root: "false",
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

describe("Root Auth Middleware", () => {
  describe("Acesso de Usuário Root", () => {
    test("Deve permitir acesso quando usuário é root (root=true)", async () => {
      const req = makeFakeRequest({
        params: { root: "true" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Deve chamar next() sem argumentos para usuário root", async () => {
      const req = makeFakeRequest({
        params: { root: "true" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe("Bloqueio de Usuário Não Root", () => {
    test("Deve retornar 403 quando usuário não é root (root=false)", async () => {
      const req = makeFakeRequest({
        params: { root: "false" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Acesso negado. Apenas usuários root podem acessar este recurso.",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando parâmetro root está indefinido", async () => {
      const req = makeFakeRequest({
        params: {},
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando parâmetro root é string vazia", async () => {
      const req = makeFakeRequest({
        params: { root: "" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando parâmetro root é qualquer valor diferente de 'true'", async () => {
      const req = makeFakeRequest({
        params: { root: "TRUE" }, // Case sensitive
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Isolamento de Dados - Usuário Root vs Admin", () => {
    test("Usuário ADMIN sem flag root deve ser bloqueado em rotas exclusivas de root", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userType: "ADMIN",
          userContractId: "contract_123",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Usuário ROOT deve ter acesso mesmo sem contractId", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userType: "ADMIN",
          userContractId: "", // Root pode não ter contrato
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await rootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});







