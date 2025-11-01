# Módulo de Controle de Materiais e Endpoints de Warehouse

## Visão Geral

Implementação completa do módulo de controle de materiais no sistema, incluindo modelos de banco de dados e endpoints CRUD para gerenciamento de almoxarifados (warehouses).

## Mudanças Realizadas

### 1. Schema do Banco de Dados (Prisma)

Adicionados três novos modelos no `prisma/schema.prisma`:

- **Material** (`materiais`): Catálogo de materiais por contrato
  - Campos: `name`, `description` (opcional), `unit` (opcional), `contractId`
  - Relacionamentos: `Contract`, `MaterialOrder[]`, `ServiceType[]` (many-to-many)

- **Warehouse** (`almoxarifados`): Almoxarifados/depósitos por contrato
  - Campos: `name`, `address` (opcional), `contractId`
  - Relacionamentos: `Contract`, `MaterialOrder[]`
  - Suporta múltiplos almoxarifados por contrato

- **MaterialOrder** (`materiais_ordem`): Registro de materiais utilizados em ordens
  - Campos: `quantity`, `orderId`, `materialId`, `warehouseId` (opcional)
  - Relacionamentos: `Order`, `Material`, `Warehouse`

Atualizações em modelos existentes:
- **Contract**: Adicionadas relações `materials Material[]` e `warehouses Warehouse[]`
- **Order**: Adicionada relação `materialOrders MaterialOrder[]`
- **ServiceType**: Adicionada relação `suggestedMaterials Material[]` (many-to-many)

### 2. Endpoints de Warehouse

Implementação completa seguindo Clean Architecture:

#### Domain Layer
- `src/domain/models/warehouse.ts` - Modelo WarehouseModel
- `src/domain/usecases/create-warehouse.ts` - Interface CreateWarehouse
- `src/domain/usecases/list-warehouse.ts` - Interface ListWarehouse
- `src/domain/usecases/edit-warehouse.ts` - Interface EditWarehouse

#### Data Layer
- Protocols: `create-warehouse-repository.ts`, `list-warehouse-repository.ts`, `edit-warehouse-repository.ts`
- Usecases: `db-create-warehouse.ts`, `db-list-warehouse.ts`, `db-edit-warehouse.ts`

#### Infrastructure Layer
- `src/infra/db/postgresql/warehouse/warehouse-postgresql-repository.ts`
  - Validação de contractId
  - Validação de unicidade de nome por contrato
  - Inclusão de dados do contrato (number e contractor) nas respostas

#### Presentation Layer
- Controllers: `create-warehouse-controller.ts`, `list-warehouse-controller.ts`, `edit-warehouse-controller.ts`
- Tratamento de erros consistente com outros endpoints

#### Main Layer
- Factories: `create-warehouse-factory.ts`, `list-warehouse-factory.ts`, `edit-warehouse-factory.ts`
- Routes: `warehouse-routes.ts`

### 3. Endpoints Disponíveis

- `POST /api/create-warehouse` - Criar warehouse
  - Body: `{ name: string, contractId: string, address?: string | null }`
  - Retorna warehouse com dados do contrato

- `GET /api/list-warehouse` - Listar warehouses
  - Query params: `filterContractId` (opcional)
  - Retorna lista com dados do contrato (number e contractor)

- `PUT /api/edit-warehouse` - Editar warehouse
  - Body: `{ id: string, name: string, address?: string | null }`
  - Retorna warehouse atualizado com dados do contrato

Todos os endpoints:
- Protegidos com middlewares `auth` e `contractAuth`
- Retornam dados do contrato formatados para exibição na tabela
- Validam unicidade de nome por contrato
- Não permitem alteração de `contractId` após criação

### 4. Migração do Banco de Dados

Criada migração Prisma: `20251101203528_add_materials_module`
- Criação das tabelas `materiais`, `almoxarifados`, `materiais_ordem`
- Criação de índices e foreign keys
- Relação many-to-many entre Material e ServiceType

## Notas Técnicas

- O módulo suporta rastreamento de uso de materiais (sem controle de estoque)
- Múltiplos almoxarifados por contrato são permitidos
- Dados do contrato são incluídos automaticamente nas respostas para facilitar exibição no frontend
- Validações garantem integridade referencial e unicidade de nomes

