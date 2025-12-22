import { Request, Response, NextFunction } from "express";
import { adminOrRootAuth } from "./admin-or-root-auth";
import { UserType } from "../../domain/models/user-type";

const makeFakeRequest = (
  overrides: Partial<Request> = {}
): Partial<Request> => ({
  params: {
    root: "false",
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

describe("Admin Or Root Auth Middleware", () => {
  describe("Acesso de Usuário Root", () => {
    test("Deve permitir acesso quando usuário é ROOT", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userType: UserType.ADMIN,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Deve permitir acesso para ROOT mesmo com userType OPERATIONAL", async () => {
      // Root tem acesso independente do userType
      const req = makeFakeRequest({
        params: {
          root: "true",
          userType: UserType.OPERATIONAL,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe("Acesso de Usuário Admin", () => {
    test("Deve permitir acesso quando userType é ADMIN (não root)", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userType: UserType.ADMIN,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Deve chamar next() sem argumentos para usuário ADMIN", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userType: UserType.ADMIN,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe("Bloqueio de Usuário Operacional", () => {
    test("Deve retornar 403 quando userType é OPERATIONAL e não é root", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userType: UserType.OPERATIONAL,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Acesso negado. Apenas usuários root ou administrativos podem acessar este recurso.",
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Casos de Borda", () => {
    test("Deve retornar 403 quando userType está indefinido e não é root", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando root é undefined e userType não é ADMIN", async () => {
      const req = makeFakeRequest({
        params: {
          userType: UserType.OPERATIONAL,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 403 quando ambos root e userType são inválidos", async () => {
      const req = makeFakeRequest({
        params: {
          root: "invalid",
          userType: "INVALID",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Comparação: Root vs Admin vs Operational", () => {
    test("Cenário completo: ROOT permite, ADMIN permite, OPERATIONAL bloqueia", async () => {
      // ROOT - deve permitir
      const reqRoot = makeFakeRequest({
        params: { root: "true", userType: UserType.OPERATIONAL },
      }) as Request;
      const resRoot = makeFakeResponse() as Response;
      const nextRoot = makeNextFunction();

      await adminOrRootAuth(reqRoot, resRoot, nextRoot);
      expect(nextRoot).toHaveBeenCalled();

      // ADMIN - deve permitir
      const reqAdmin = makeFakeRequest({
        params: { root: "false", userType: UserType.ADMIN },
      }) as Request;
      const resAdmin = makeFakeResponse() as Response;
      const nextAdmin = makeNextFunction();

      await adminOrRootAuth(reqAdmin, resAdmin, nextAdmin);
      expect(nextAdmin).toHaveBeenCalled();

      // OPERATIONAL - deve bloquear
      const reqOp = makeFakeRequest({
        params: { root: "false", userType: UserType.OPERATIONAL },
      }) as Request;
      const resOp = makeFakeResponse() as Response;
      const nextOp = makeNextFunction();

      await adminOrRootAuth(reqOp, resOp, nextOp);
      expect(resOp.status).toHaveBeenCalledWith(403);
      expect(nextOp).not.toHaveBeenCalled();
    });
  });

  describe("Casos Sensíveis a Maiúsculas/Minúsculas", () => {
    test("Deve retornar 403 quando userType é 'admin' em minúsculas (não root)", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userType: "admin",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve permitir quando root é 'true' exatamente (case sensitive)", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userType: "invalid",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test("Deve bloquear quando root é 'TRUE' em maiúsculas e userType inválido", async () => {
      const req = makeFakeRequest({
        params: {
          root: "TRUE", // Não é exatamente "true"
          userType: UserType.OPERATIONAL,
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await adminOrRootAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});







