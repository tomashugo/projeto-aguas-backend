import { Request, Response, NextFunction } from "express";
import { contractAuth } from "./contract-auth";

const makeFakeRequest = (
  overrides: Partial<Request> = {}
): Partial<Request> => ({
  params: {
    root: "false",
    userContractId: "user_contract_123",
    targetContractId: "",
    filterContractId: "",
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

describe("Contract Auth Middleware - Isolamento de Dados por Contrato", () => {
  beforeEach(() => {
    // Silencia console.log nos testes
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("REGRA 1: Usuário Root - Acesso Total a Todos os Contratos", () => {
    test("Usuário ROOT deve ter acesso permitido sem filterContractId", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userContractId: "",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Usuário ROOT pode acessar dados de qualquer contrato específico", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userContractId: "",
          filterContractId: "any_other_contract_id",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Usuário ROOT não precisa ter contractId vinculado", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userContractId: "", // Root sem contrato vinculado
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Usuário ROOT pode ver dados de todos os contratos (sem filtro aplicado)", async () => {
      const req = makeFakeRequest({
        params: {
          root: "true",
          userContractId: "root_contract",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      // Root não deve ter filterContractId aplicado automaticamente
      expect(req.params.filterContractId).toBe("");
      expect(next).toHaveBeenCalled();
    });
  });

  describe("REGRA 2: Usuário Administrativo - Acesso Apenas ao Próprio Contrato", () => {
    test("Usuário ADMIN deve ter filterContractId definido automaticamente como seu contractId", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "admin_contract_123",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(req.params.filterContractId).toBe("admin_contract_123");
      expect(next).toHaveBeenCalled();
    });

    test("Usuário ADMIN pode acessar dados do próprio contrato quando filterContractId já está definido", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "admin_contract_123",
          filterContractId: "admin_contract_123", // Mesmo contrato
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    test("Usuário ADMIN NÃO pode acessar dados de outro contrato - deve retornar 403", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "admin_contract_123",
          filterContractId: "OTHER_CONTRACT_456", // Contrato diferente!
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Você não tem permissão para acessar este contrato",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("Usuário ADMIN sem contractId vinculado deve retornar 403", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "", // Sem contrato vinculado
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Usuário não possui contrato vinculado",
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("REGRA 3: Isolamento Estrito de Dados", () => {
    test("Tentativa de acessar contrato inexistente/nulo deve usar contrato do usuário", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "user_contract_abc",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(req.params.filterContractId).toBe("user_contract_abc");
      expect(next).toHaveBeenCalled();
    });

    test("Usuário não-root tentando bypass com targetContractId diferente deve usar userContractId", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "user_real_contract",
          targetContractId: "attempted_bypass_contract",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(req.params.filterContractId).toBe("user_real_contract");
      expect(next).toHaveBeenCalled();
    });
  });

  describe("Cenários de Segurança - Tentativas de Bypass", () => {
    test("Usuário não-root não pode acessar outro contrato mesmo com filterContractId na URL", async () => {
      // Simula um usuário tentando manipular a URL para ver dados de outro contrato
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "legitimate_contract",
          filterContractId: "hacked_contract_id",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Flag root como string 'false' deve ser tratada corretamente", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false", // String "false" não é boolean false
          userContractId: "contract_123",
          filterContractId: "different_contract",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      // Deve bloquear porque root !== "true"
      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Flag root como valor não-string deve ser tratada como não-root", async () => {
      const req = makeFakeRequest({
        params: {
          root: "1", // Tentativa de bypass
          userContractId: "contract_123",
          filterContractId: "different_contract",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      // Deve bloquear porque root !== "true"
      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("Usuário sem userContractId e sem filterContractId deve ser bloqueado", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "",
          targetContractId: "",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        msg: "Usuário não possui contrato vinculado",
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Integração: Root vs Admin vs Sem Contrato", () => {
    test("Comparação: ROOT pode ver tudo, ADMIN só seu contrato", async () => {
      const contractIdAlvo = "target_contract_xyz";

      // Teste ROOT
      const reqRoot = makeFakeRequest({
        params: {
          root: "true",
          userContractId: "",
          filterContractId: contractIdAlvo,
        },
      }) as Request;
      const resRoot = makeFakeResponse() as Response;
      const nextRoot = makeNextFunction();

      await contractAuth(reqRoot, resRoot, nextRoot);
      expect(nextRoot).toHaveBeenCalled();

      // Teste ADMIN com contrato diferente
      const reqAdmin = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "admin_own_contract",
          filterContractId: contractIdAlvo,
        },
      }) as Request;
      const resAdmin = makeFakeResponse() as Response;
      const nextAdmin = makeNextFunction();

      await contractAuth(reqAdmin, resAdmin, nextAdmin);
      expect(resAdmin.status).toHaveBeenCalledWith(403);
      expect(nextAdmin).not.toHaveBeenCalled();

      // Teste ADMIN com mesmo contrato
      const reqAdminSame = makeFakeRequest({
        params: {
          root: "false",
          userContractId: contractIdAlvo,
          filterContractId: contractIdAlvo,
        },
      }) as Request;
      const resAdminSame = makeFakeResponse() as Response;
      const nextAdminSame = makeNextFunction();

      await contractAuth(reqAdminSame, resAdminSame, nextAdminSame);
      expect(nextAdminSame).toHaveBeenCalled();
    });
  });

  describe("Uso de targetContractId vs userContractId", () => {
    test("Deve priorizar userContractId sobre targetContractId para usuários não-root", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "user_contract",
          targetContractId: "target_contract",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      // O middleware deve usar userContractId, não targetContractId
      expect(req.params.filterContractId).toBe("user_contract");
      expect(next).toHaveBeenCalled();
    });

    test("Deve usar targetContractId como fallback quando userContractId está vazio", async () => {
      const req = makeFakeRequest({
        params: {
          root: "false",
          userContractId: "",
          targetContractId: "fallback_contract",
          filterContractId: "",
        },
      }) as Request;
      const res = makeFakeResponse() as Response;
      const next = makeNextFunction();

      await contractAuth(req, res, next);

      // Quando userContractId está vazio, usa targetContractId como fallback
      expect(req.params.filterContractId).toBe("fallback_contract");
      expect(next).toHaveBeenCalled();
    });
  });
});







