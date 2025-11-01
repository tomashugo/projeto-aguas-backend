# Implementação de Endpoints CRUD para Materials

## Visão Geral

Implementação completa dos endpoints CRUD para Materials seguindo o padrão Clean Architecture estabelecido nos endpoints de Warehouse, incluindo o endpoint `/load-material/:id` para carregar um material específico por ID.

## Mudanças Realizadas

### 1. Domain Layer

#### Modelo
- `src/domain/models/material.ts` - Interface MaterialModel com campos: id, name, description, unit, contractId, createdAt, updatedAt

#### Use Cases (Interfaces)
- `src/domain/usecases/create-material.ts` - Interface CreateMaterial com CreateMaterialModel
- `src/domain/usecases/list-material.ts` - Interface ListMaterial 
- `src/domain/usecases/edit-material.ts` - Interface EditMaterial
- `src/domain/usecases/load-material.ts` - Interface LoadMaterial (retorna MaterialModel | null)

### 2. Data Layer

#### Protocols (Repositories)
- `src/data/protocols/db/material/create-material-repository.ts`
- `src/data/protocols/db/material/list-material-repository.ts`
- `src/data/protocols/db/material/edit-material-repository.ts`
- `src/data/protocols/db/material/load-material-repository.ts`

#### Use Cases (Implementações)
- `src/data/usecases/create-material/db-create-material.ts`
- `src/data/usecases/list-material/db-list-material.ts`
- `src/data/usecases/edit-material/db-edit-material.ts`
- `src/data/usecases/load-material/db-load-material.ts`

### 3. Infrastructure Layer

#### Repository Prisma
- `src/infra/db/postgresql/material/material-postgresql-repository.ts`
  - Implementa todos os 4 protocolos de repositório
  - Valida contractId existente (create/edit)
  - Valida unicidade de nome por contrato (create/edit)
  - Não permite alteração de contractId após criação
  - Todas as operações CRUD implementadas

### 4. Presentation Layer

#### Controllers
- `src/presentation/controllers/material/create-material-controller.ts`
- `src/presentation/controllers/material/list-material-controller.ts`
- `src/presentation/controllers/material/edit-material-controller.ts`
- `src/presentation/controllers/material/load-material-controller.ts` - Retorna 404 se não encontrar

### 5. Main Layer

#### Factories
- `src/main/factories/material/create-material-factory.ts`
- `src/main/factories/material/list-material-factory.ts`
- `src/main/factories/material/edit-material-factory.ts`
- `src/main/factories/material/load-material-factory.ts`
- `src/main/factories/material/index.ts` - Barrel export

#### Routes
- `src/main/routes/material-routes.ts`
  - POST `/api/create-material` - jsonParser, auth, contractAuth
  - GET `/api/list-material` - auth, contractAuth (filterContractId via params do middleware)
  - PUT `/api/edit-material` - jsonParser, auth, contractAuth
  - GET `/api/load-material/:id` - auth, contractAuth

## Endpoints Disponíveis

- `POST /api/create-material` - Body: `{ name: string, contractId: string, description?: string | null, unit?: string | null }`
  - Cria um novo material no catálogo do contrato
  - Valida unicidade de nome por contrato

- `GET /api/list-material` - Filtra por contractId (via middleware contractAuth)
  - Retorna lista de materiais do contrato do usuário
  - Root users podem filtrar por qualquer contrato

- `PUT /api/edit-material` - Body: `{ id: string, name: string, description?: string | null, unit?: string | null }`
  - Edita um material existente
  - Não permite alteração de contractId
  - Valida unicidade de nome por contrato

- `GET /api/load-material/:id` - Retorna material por ID ou 404 se não encontrado
  - Carrega um material específico por ID

## Validações

- ContractId deve existir (validação no repositório)
- Nome deve ser único por contrato (create/edit)
- ContractId não pode ser alterado após criação (edit)
- Todos os campos opcionais podem ser null (description, unit)
- Material não encontrado retorna 404 (load endpoint)

## Notas Técnicas

- Segue exatamente o padrão dos endpoints de warehouse
- Usa LogControllerDecorator nas factories para logging
- Tratamento de erros consistente (badRequest para validações, serverError para erros inesperados, notFound para load-material)
- Middlewares: auth + contractAuth em todos os endpoints
- filterContractId é obtido via httpRequest.params (fornecido pelo middleware contractAuth)

