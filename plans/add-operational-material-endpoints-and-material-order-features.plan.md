# Adicionar Endpoints Operacionais de Material e Funcionalidades de Material Order

## Resumo

Implementação de endpoints operacionais para materiais e warehouses, além de funcionalidades completas de material-order com relacionamentos.

## Mudanças Realizadas

### 1. Endpoints Operacionais em app-routes.ts

#### `/app/list-material`
- GET endpoint acessível apenas para usuários operacionais
- Filtra automaticamente materiais pelo `contractId` do usuário logado
- Usa `operationalAuth` middleware

#### `/app/list-warehouse`
- GET endpoint acessível apenas para usuários operacionais
- Filtra automaticamente warehouses pelo `contractId` do usuário logado
- Usa `operationalAuth` middleware

#### `/app/create-material-order`
- POST endpoint movido de `material-order-routes.ts` para `app-routes.ts`
- Acessível apenas para usuários operacionais
- Usa `operationalAuth` middleware

### 2. Endpoint de Listagem de Material Order

#### `/list-material-order`
- GET endpoint em `material-order-routes.ts`
- Suporta query parameter opcional `orderId` para filtrar por ordem
- Retorna dados relacionados de `order`, `material` e `warehouse`
- Estrutura de resposta inclui:
  - `order`: contractId, number, contract (number, contractor)
  - `material`: name, unit
  - `warehouse`: name, address (opcional)

### 3. Melhorias no Express Route Adapter

- Adicionado suporte para query parameters
- Query parameters agora são incluídos em `httpRequest.params` para acesso nos controllers

### 4. Arquivos Criados

#### Controllers Operacionais
- `src/presentation/controllers/app/list-material-controller.ts`
- `src/presentation/controllers/app/list-warehouse-controller.ts`
- `src/presentation/controllers/material-order/list-material-order-controller.ts`

#### Factories
- `src/main/factories/app/list-material-factory.ts`
- `src/main/factories/app/list-warehouse-factory.ts`
- `src/main/factories/material-order/list-material-order-factory.ts`

#### Models e Types
- `src/domain/models/material-order.ts` - Adicionado `MaterialOrderWithRelations`

#### Usecases
- `src/data/usecases/list-material-order/db-list-material-order.ts`
- `src/data/usecases/create-material-order/`
- `src/data/usecases/edit-material-order/`
- `src/data/usecases/load-material-order/`

#### Repositories
- `src/infra/db/postgresql/material-order/material-order-postgresql-repository.ts`

### 5. Mudanças em Arquivos Existentes

- `src/main/routes/app-routes.ts` - Adicionados endpoints operacionais
- `src/main/routes/material-order-routes.ts` - Adicionado endpoint de listagem
- `src/main/adapters/express/express-route-adapter.ts` - Suporte a query parameters
- `src/infra/db/postgresql/material-order/material-order-postgresql-repository.ts` - Método list com relacionamentos

## Notas Técnicas

- Todos os endpoints operacionais usam `userContractId` do middleware `auth` para filtragem automática
- O endpoint `/list-material-order` inclui relacionamentos aninhados do Prisma
- O tipo `MaterialOrderWithRelations` estende `MaterialOrderModel` sem quebrar compatibilidade

