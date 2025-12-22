---
name: Testes de Autorização
overview: Implementar testes unitários abrangentes para cobrir o sistema de autenticação e autorização, garantindo que as regras de acesso por tipo de usuário e contrato funcionem corretamente.
todos:
  - id: middleware-auth-tests
    content: Criar testes para middleware auth.ts (autenticacao JWT)
    status: completed
  - id: middleware-root-auth-tests
    content: Criar testes para root-auth.ts (verificacao usuario root)
    status: completed
  - id: middleware-admin-auth-tests
    content: Criar testes para admin-auth.ts (verificacao usuario admin)
    status: completed
  - id: middleware-operational-auth-tests
    content: Criar testes para operational-auth.ts (verificacao usuario operacional)
    status: completed
  - id: middleware-contract-auth-tests
    content: Criar testes para contract-auth.ts (isolamento por contrato - CRITICO)
    status: completed
  - id: middleware-admin-or-root-tests
    content: Criar testes para admin-or-root-auth.ts
    status: completed
  - id: controller-tests
    content: Criar testes para controllers principais (list-order, list-contract, etc.)
    status: completed
  - id: update-build-script
    content: Atualizar package.json para rodar testes no build
    status: completed
---

# Plano de Testes Unitarios - Sistema de Autorizacao

## Analise do Sistema

O sistema segue Clean Architecture com as seguintes camadas criticas para autorizacao:

### Tipos de Usuario

```
UserType: ADMIN | OPERATIONAL
AccountModel.root: boolean (acesso total)
AccountModel.contractId: string | null
```

### Middlewares de Autorizacao

| Middleware | Funcao |
|------------|--------|
| `auth.ts` | Autenticacao JWT, carrega dados do usuario |
| `rootAuth.ts` | Permite apenas usuarios root |
| `adminAuth.ts` | Permite apenas usuarios ADMIN |
| `operationalAuth.ts` | Permite apenas usuarios OPERATIONAL |
| `contractAuth.ts` | Filtra acesso por contrato (critico!) |
| `adminOrRootAuth.ts` | Permite root OU admin |

### Diagrama de Fluxo de Autorizacao

```mermaid
flowchart TD
    Request[Request HTTP] --> Auth[auth middleware]
    Auth -->|Token invalido| Reject401[401 Unauthorized]
    Auth -->|Token valido| LoadUser[Carrega dados do usuario]
    LoadUser --> CheckRoute{Tipo de Rota?}
    
    CheckRoute -->|/api/app/*| OperationalAuth[operationalAuth]
    CheckRoute -->|/api/contract/*| RootAuth[rootAuth]
    CheckRoute -->|/api/* outros| ContractAuth[contractAuth]
    
    OperationalAuth -->|userType != OPERATIONAL| Reject403Op[403 Forbidden]
    OperationalAuth -->|userType == OPERATIONAL| AllowOp[Permite Acesso]
    
    RootAuth -->|root != true| Reject403Root[403 Forbidden]
    RootAuth -->|root == true| AllowRoot[Permite Acesso Total]
    
    ContractAuth -->|root == true| AllowAll[Acesso a Todos Contratos]
    ContractAuth -->|root == false| FilterContract[Filtra por contractId]
    FilterContract -->|contractId diferente| Reject403Contract[403 Forbidden]
    FilterContract -->|contractId valido| AllowFiltered[Permite Acesso Filtrado]
```

---

## Estrutura de Testes Proposta

### 1. Testes de Middlewares (Prioridade Alta)

Arquivos a criar em `src/main/middlewares/`:

- [`auth.test.ts`](src/main/middlewares/auth.test.ts) - Testa autenticacao JWT e carregamento de dados
- [`root-auth.test.ts`](src/main/middlewares/root-auth.test.ts) - Testa acesso exclusivo para root
- [`admin-auth.test.ts`](src/main/middlewares/admin-auth.test.ts) - Testa acesso exclusivo para admin
- [`operational-auth.test.ts`](src/main/middlewares/operational-auth.test.ts) - Testa acesso exclusivo para operacional
- [`contract-auth.test.ts`](src/main/middlewares/contract-auth.test.ts) - Testa isolamento por contrato
- [`admin-or-root-auth.test.ts`](src/main/middlewares/admin-or-root-auth.test.ts) - Testa acesso combinado

#### Cenarios Criticos para `contract-auth.test.ts`:

```typescript
// Cenarios a testar:
// 1. Usuario root tem acesso a TODOS os contratos
// 2. Usuario admin so ve dados do SEU contrato
// 3. Usuario admin NAO pode acessar contrato de outro usuario
// 4. Usuario administrativo sem contrato vinculado recebe 403, usuários root não precisam ter contrato vinculado
```

### 2. Testes de Controllers (Prioridade Media)

Arquivos a criar em `src/presentation/controllers/`:

- [`order/list-order-controller.test.ts`](src/presentation/controllers/order/list-order-controller.test.ts)
- [`contract/list-contract-controller.test.ts`](src/presentation/controllers/contract/list-contract-controller.test.ts)
- [`team/list-team-controller.test.ts`](src/presentation/controllers/team/list-team-controller.test.ts)
- [`material/list-material-controller.test.ts`](src/presentation/controllers/material/list-material-controller.test.ts)

### 3. Testes de Repositories (Prioridade Media)

Testes para validar que o filtro por contractId e aplicado corretamente:

- [`src/infra/db/postgresql/order/order-postgresql-repository.test.ts`](src/infra/db/postgresql/order/order-postgresql-repository.test.ts)
- [`src/infra/db/postgresql/team/team-postgresql-repository.test.ts`](src/infra/db/postgresql/team/team-postgresql-repository.test.ts)

---

## Regras de Negocio a Cobrir

### Regra 1: Usuario Root - Acesso Total

```typescript
// Usuario com root=true deve:
// - Ver dados de TODOS os contratos
// - Acessar rotas exclusivas (/api/contract/*)
// - Nao ter filterContractId aplicado nas queries
```

### Regra 2: Usuario Admin - Acesso ao Proprio Contrato

```typescript
// Usuario com userType=ADMIN e root=false deve:
// - Ver APENAS dados do contrato vinculado
// - Ter filterContractId = seu contractId
// - Receber 403 ao tentar acessar outro contrato
```

### Regra 3: Usuario Operacional - Acesso Restrito a /api/app

```typescript
// Usuario com userType=OPERATIONAL deve:
// - Acessar APENAS rotas que comecam com /api/app/*
// - Receber 403 em outras rotas
```

---

## Configuracao do Build

Atualizar [`package.json`](package.json) para garantir que o build so passa se os testes forem bem sucedidos:

```json
{
  "scripts": {
    "build": "npm run test && rimraf dist && tsc",
    "prebuild": "npm run test"
  }
}
```

---

## Arquivos Principais Envolvidos

| Arquivo | Funcao |
|---------|--------|
| [`src/main/middlewares/auth.ts`](src/main/middlewares/auth.ts) | Autenticacao JWT |
| [`src/main/middlewares/contract-auth.ts`](src/main/middlewares/contract-auth.ts) | Isolamento por contrato |
| [`src/main/middlewares/root-auth.ts`](src/main/middlewares/root-auth.ts) | Verificacao root |
| [`src/main/middlewares/admin-auth.ts`](src/main/middlewares/admin-auth.ts) | Verificacao admin |
| [`src/main/middlewares/operational-auth.ts`](src/main/middlewares/operational-auth.ts) | Verificacao operacional |
| [`src/domain/models/user-type.ts`](src/domain/models/user-type.ts) | Enum de tipos de usuario |
| [`src/domain/models/account.ts`](src/domain/models/account.ts) | Modelo de conta |

---

## Observacoes

1. Os testes devem seguir o padrao ja existente no projeto (stubs, makeSut, etc.)
2. Nenhum teste existente sera alterado (conforme regra do projeto)
3. Os testes serao escritos em portugues (comentarios e descricoes)
4. O build sera configurado para falhar se algum teste falhar







