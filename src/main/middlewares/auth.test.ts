import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { auth } from "./auth";
import { AccountPostgresqlRepository } from "../../infra/db/postgresql/account/account-postgresql-repository";
import env from "../config/env";
import { UserType } from "../../domain/models/user-type";

// Mock do repositório
jest.mock(
  "../../infra/db/postgresql/account/account-postgresql-repository"
);

const makeAccountModel = (overrides: any = {}) => ({
  id: "any_account_id",
  name: "any_name",
  email: "any_email@mail.com",
  password: "hashed_password",
  tokenVersion: 1,
  accessToken: "any_token",
  root: false,
  userType: UserType.ADMIN,
  contractId: "any_contract_id",
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const makeFakeRequest = (overrides: Partial<Request> = {}): Partial<Request> => ({
  headers: {
    authorization: "Bearer valid_token",
  },
  params: {},
  ...overrides,
});

const makeFakeResponse = (): Partial<Response> => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const makeNextFunction = (): NextFunction => jest.fn();

describe("Auth Middleware", () => {
  let mockLoadById: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockLoadById = jest.fn();
    (AccountPostgresqlRepository as jest.Mock).mockImplementation(() => ({
      loadById: mockLoadById,
    }));
  });

  describe("Validação do Token", () => {
    test("Deve retornar 401 quando authorization header está ausente", async () => {
      const req = makeFakeRequest({ headers: {} }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await auth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Token ausente ou mal formado",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 401 quando token não começa com Bearer", async () => {
      const req = makeFakeRequest({
        headers: { authorization: "InvalidToken" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await auth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Token ausente ou mal formado",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 401 quando token JWT é inválido", async () => {
      const req = makeFakeRequest({
        headers: { authorization: "Bearer invalid_jwt_token" },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await auth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ msg: "Token inválido/expirado" });
      expect(next).not.toHaveBeenCalled();
    });

    test("Deve retornar 401 quando token JWT está expirado", async () => {
      const expiredToken = jwt.sign(
        { id: "any_id", tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "-1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${expiredToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await auth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ msg: "Token inválido/expirado" });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Validação da Conta", () => {
    test("Deve retornar 401 quando conta não é encontrada no banco", async () => {
      const validToken = jwt.sign(
        { id: "nonexistent_id", tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(null);

      await auth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ msg: "Token inválido" });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Carregamento de Dados do Usuário", () => {
    test("Deve carregar dados do usuário ADMIN corretamente e chamar next()", async () => {
      const account = makeAccountModel({
        userType: UserType.ADMIN,
        root: false,
        contractId: "contract_123",
      });
      const validToken = jwt.sign(
        { id: account.id, tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(req.params.accountId).toBe(account.id);
      expect(req.params.accountName).toBe(account.name);
      expect(req.params.accountEmail).toBe(account.email);
      expect(req.params.userContractId).toBe("contract_123");
      expect(req.params.root).toBe("false");
      expect(req.params.userType).toBe(UserType.ADMIN);
      expect(next).toHaveBeenCalled();
    });

    test("Deve carregar dados do usuário ROOT corretamente", async () => {
      const account = makeAccountModel({
        userType: UserType.ADMIN,
        root: true,
        contractId: null,
      });
      const validToken = jwt.sign(
        { id: account.id, tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(req.params.root).toBe("true");
      expect(req.params.userContractId).toBe("");
      expect(next).toHaveBeenCalled();
    });

    test("Deve carregar dados do usuário OPERATIONAL corretamente", async () => {
      const account = makeAccountModel({
        userType: UserType.OPERATIONAL,
        root: false,
        contractId: "operational_contract",
      });
      const validToken = jwt.sign(
        { id: account.id, tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(req.params.userType).toBe(UserType.OPERATIONAL);
      expect(req.params.userContractId).toBe("operational_contract");
      expect(next).toHaveBeenCalled();
    });

    test("Deve definir userContractId como string vazia quando contractId é null", async () => {
      const account = makeAccountModel({
        contractId: null,
      });
      const validToken = jwt.sign(
        { id: account.id, tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(req.params.userContractId).toBe("");
      expect(next).toHaveBeenCalled();
    });
  });

  describe("Cenários de Segurança", () => {
    test("Deve usar o ID do payload JWT para buscar conta no banco", async () => {
      const account = makeAccountModel();
      const validToken = jwt.sign(
        { id: "payload_user_id", tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(mockLoadById).toHaveBeenCalledWith("payload_user_id");
    });

    test("Deve armazenar o accessToken no params para uso posterior", async () => {
      const account = makeAccountModel();
      const validToken = jwt.sign(
        { id: account.id, tokenVersion: 1 },
        env.jwtSecret,
        { expiresIn: "1h" }
      );
      const req = makeFakeRequest({
        headers: { authorization: `Bearer ${validToken}` },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      mockLoadById.mockResolvedValueOnce(account);

      await auth(req, res, next);

      expect(req.params.accountAccessToken).toBe(validToken);
    });
  });
});







