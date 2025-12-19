---
name: Persistir Alarmes de Localização
overview: Implementar persistência completa de alarmes de localização no banco de dados, incluindo modelo Prisma, repositórios, use cases, controllers e endpoints REST seguindo a arquitetura Clean Architecture do projeto.
todos:
  - id: "1"
    content: Adicionar modelo LocationAlarm no schema.prisma e criar migração
    status: pending
  - id: "2"
    content: Criar domain model e interfaces de use cases (create, list, load, end, update-read-status, count)
    status: pending
    dependencies:
      - "1"
  - id: "3"
    content: Implementar protocols de repositório na camada data
    status: pending
    dependencies:
      - "2"
  - id: "4"
    content: Implementar use cases na camada data (incluindo lógica de atualização vs criação)
    status: pending
    dependencies:
      - "3"
  - id: "5"
    content: Implementar LocationAlarmPostgresqlRepository com todas as validações
    status: pending
    dependencies:
      - "4"
  - id: "6"
    content: Criar controllers na camada presentation (incluindo paginação no list)
    status: pending
    dependencies:
      - "5"
  - id: "7"
    content: Criar factories na camada main
    status: pending
    dependencies:
      - "6"
  - id: "8"
    content: Criar arquivo de rotas location-alarm-routes.ts e registrar em routes.ts
    status: pending
    dependencies:
      - "7"
  - id: "9"
    content: Criar testes unitários para controllers (create, list, load, end, update-read-status, count)
    status: pending
    dependencies:
      - "6"
  - id: "10"
    content: Criar testes unitários para use cases (db-create-location-alarm, db-list-location-alarm, etc.)
    status: pending
    dependencies:
      - "4"
---

# Persistir Alarmes de Localização do Centro de Controle no Banco de Dados

## Visão Geral

Implementação completa do módulo de alarmes de localização seguindo a arquitetura Clean Architecture estabelecida no projeto, incluindo modelo de banco de dados, repositórios, use cases, controllers e endpoints REST.

## Estrutura de Implementação

### 1. Schema do Banco de Dados (Prisma)

**Arquivo:** `prisma/schema.prisma`

Adicionar modelo `LocationAlarm`:

```prisma
model LocationAlarm {
  id                        String   @id @default(uuid())
  accountId                 String
  operatorName              String
  basketIds                 String[] // Array de IDs das cestas
  teamNames                 String[] // Array de nomes das equipes
  type                      String   // 'no_location' | 'outdated_location' | 'off_route'
  message                   String
  startedAt                 DateTime
  endedAt                   DateTime?
  isRead                    Boolean  @default(false)
  minutesSinceLastUpdate    Int?
  minDistanceFromRoutesKm   Float?
  contractId                String?
  createdAt                 DateTime  @default(now())
  updatedAt                 DateTime  @updatedAt

  @@index([accountId])
  @@index([type])
  @@index([endedAt])
  @@index([isRead])
  @@index([contractId])
  @@index([startedAt])
  @@map("location_alarms")
}
```

**Migração:** Criar migração Prisma após adicionar o modelo.

### 2. Domain Layer

#### Modelo
- `src/domain/models/location-alarm.ts` - Interface `LocationAlarmModel`

#### Use Cases (Interfaces)
- `src/domain/usecases/create-location-alarm.ts` - Interface `CreateLocationAlarm`
- `src/domain/usecases/list-location-alarm.ts` - Interface `ListLocationAlarm` (com paginação)
- `src/domain/usecases/load-location-alarm.ts` - Interface `LoadLocationAlarm`
- `src/domain/usecases/end-location-alarm.ts` - Interface `EndLocationAlarm`
- `src/domain/usecases/update-location-alarm-read-status.ts` - Interface `UpdateLocationAlarmReadStatus`
- `src/domain/usecases/count-active-unread-location-alarms.ts` - Interface `CountActiveUnreadLocationAlarms`

### 3. Data Layer

#### Protocols (Repositories)
- `src/data/protocols/db/location-alarm/create-location-alarm-repository.ts`
- `src/data/protocols/db/location-alarm/list-location-alarm-repository.ts`
- `src/data/protocols/db/location-alarm/load-location-alarm-repository.ts`
- `src/data/protocols/db/location-alarm/end-location-alarm-repository.ts`
- `src/data/protocols/db/location-alarm/update-location-alarm-read-status-repository.ts`
- `src/data/protocols/db/location-alarm/count-active-unread-location-alarms-repository.ts`
- `src/data/protocols/db/location-alarm/find-active-alarm-by-account-and-type-repository.ts` - Para lógica de atualização

#### Use Cases (Implementações)
- `src/data/usecases/create-location-alarm/db-create-location-alarm.ts`
  - Lógica: Verifica se existe alarme ativo do mesmo tipo para o mesmo accountId
  - Se existir, atualiza preservando `isRead`
  - Caso contrário, cria novo registro
- `src/data/usecases/list-location-alarm/db-list-location-alarm.ts`
  - Implementa paginação com `page`, `limit`, `total`, `totalPages`
  - Suporta filtros: contractId, accountId, type, active, isRead, startDate, endDate
- `src/data/usecases/load-location-alarm/db-load-location-alarm.ts`
- `src/data/usecases/end-location-alarm/db-end-location-alarm.ts`
- `src/data/usecases/update-location-alarm-read-status/db-update-location-alarm-read-status.ts`
- `src/data/usecases/count-active-unread-location-alarms/db-count-active-unread-location-alarms.ts`

### 4. Infrastructure Layer

#### Repository Prisma
- `src/infra/db/postgresql/location-alarm/location-alarm-postgresql-repository.ts`
  - Implementa todos os protocolos de repositório
  - Validações: accountId obrigatório, type válido, startedAt obrigatório
  - Validação de `endedAt` (deve ser posterior a `startedAt` se fornecido)
  - Validação de campos condicionais (`minutesSinceLastUpdate` apenas para `outdated_location`, `minDistanceFromRoutesKm` apenas para `off_route`)

### 5. Presentation Layer

#### Controllers
- `src/presentation/controllers/location-alarm/create-location-alarm-controller.ts`
- `src/presentation/controllers/location-alarm/list-location-alarm-controller.ts`
  - Lê query params: contractId, accountId, type, active, isRead, startDate, endDate, page, limit
  - Retorna formato paginado: `{ alarms, total, page, limit, totalPages }`
- `src/presentation/controllers/location-alarm/load-location-alarm-controller.ts`
  - Retorna 404 se não encontrar
- `src/presentation/controllers/location-alarm/end-location-alarm-controller.ts`
- `src/presentation/controllers/location-alarm/update-location-alarm-read-status-controller.ts`
- `src/presentation/controllers/location-alarm/count-active-unread-location-alarms-controller.ts`

### 6. Main Layer

#### Factories
- `src/main/factories/location-alarm/create-location-alarm-factory.ts`
- `src/main/factories/location-alarm/list-location-alarm-factory.ts`
- `src/main/factories/location-alarm/load-location-alarm-factory.ts`
- `src/main/factories/location-alarm/end-location-alarm-factory.ts`
- `src/main/factories/location-alarm/update-location-alarm-read-status-factory.ts`
- `src/main/factories/location-alarm/count-active-unread-location-alarms-factory.ts`
- `src/main/factories/location-alarm/index.ts` - Barrel export

#### Routes
- `src/main/routes/location-alarm-routes.ts`
  - POST `/api/location-alarms` - jsonParser, auth, contractAuth (opcional)
  - GET `/api/location-alarms` - auth, contractAuth (opcional)
  - GET `/api/location-alarms/:id` - auth, contractAuth (opcional)
  - PATCH `/api/location-alarms/:id/end` - jsonParser, auth, contractAuth (opcional)
  - PATCH `/api/location-alarms/:id/read-status` - jsonParser, auth, contractAuth (opcional)
  - GET `/api/location-alarms/count/active-unread` - auth, contractAuth (opcional)

## Regras de Negócio Implementadas

1. **Criação/Atualização:**
   - Verifica se existe alarme ativo (`endedAt === null`) do mesmo `type` para o mesmo `accountId`
   - Se existir, atualiza preservando `isRead` original
   - Caso contrário, cria novo registro

2. **Finalização:**
   - Define `endedAt` com data/hora fornecida (ou atual se não fornecida)
   - Preserva `isRead`

3. **Status de Leitura:**
   - `isRead` pode ser alterado a qualquer momento
   - Padrão: `false` para novos alarmes

4. **Validações:**
   - `accountId` obrigatório
   - `type` deve ser um dos valores válidos: `'no_location' | 'outdated_location' | 'off_route'`
   - `startedAt` obrigatório
   - `endedAt` pode ser `null` (ativo) ou uma data posterior a `startedAt`
   - `minutesSinceLastUpdate` apenas para `outdated_location`
   - `minDistanceFromRoutesKm` apenas para `off_route`

5. **Paginação:**
   - `page` padrão: 1
   - `limit` padrão: 50
   - Retorna `total`, `totalPages` calculados

6. **Filtros:**
   - `active`: filtra por `endedAt === null` (true) ou `endedAt !== null` (false)
   - `startDate`/`endDate`: filtram por `startedAt`
   - `contractId`, `accountId`, `type`, `isRead`: filtros diretos

## Endpoints

1. **POST** `/api/location-alarms` - Criar/atualizar alarme
2. **GET** `/api/location-alarms` - Listar alarmes (com paginação e filtros)
3. **GET** `/api/location-alarms/:id` - Obter alarme por ID
4. **PATCH** `/api/location-alarms/:id/end` - Finalizar alarme
5. **PATCH** `/api/location-alarms/:id/read-status` - Atualizar status de leitura
6. **GET** `/api/location-alarms/count/active-unread` - Contar alarmes ativos não lidos

## Testes Unitários

Seguindo o padrão estabelecido no projeto e as regras de testes (testes existentes são imutáveis), criar testes unitários para todas as funcionalidades:

### Testes de Controllers

- `src/presentation/controllers/location-alarm/create-location-alarm-controller.test.ts`
  - Testa criação de novo alarme
  - Testa atualização de alarme existente (preservando isRead)
  - Testa validações (accountId obrigatório, type válido, etc.)
  - Testa tratamento de erros

- `src/presentation/controllers/location-alarm/list-location-alarm-controller.test.ts`
  - Testa listagem com paginação (page, limit, total, totalPages)
  - Testa filtros (contractId, accountId, type, active, isRead, startDate, endDate)
  - Testa valores padrão de paginação (page=1, limit=50)
  - Testa isolamento por contrato (se aplicável)
  - Testa tratamento de erros

- `src/presentation/controllers/location-alarm/load-location-alarm-controller.test.ts`
  - Testa carregamento de alarme existente
  - Testa retorno 404 quando alarme não encontrado
  - Testa tratamento de erros

- `src/presentation/controllers/location-alarm/end-location-alarm-controller.test.ts`
  - Testa finalização de alarme (definindo endedAt)
  - Testa preservação de isRead ao finalizar
  - Testa retorno 404 quando alarme não encontrado
  - Testa tratamento de erros

- `src/presentation/controllers/location-alarm/update-location-alarm-read-status-controller.test.ts`
  - Testa atualização de isRead para true
  - Testa atualização de isRead para false
  - Testa retorno 404 quando alarme não encontrado
  - Testa tratamento de erros

- `src/presentation/controllers/location-alarm/count-active-unread-location-alarms-controller.test.ts`
  - Testa contagem de alarmes ativos não lidos
  - Testa filtro por contractId (opcional)
  - Testa tratamento de erros

### Testes de Use Cases

- `src/data/usecases/create-location-alarm/db-create-location-alarm.test.ts`
  - Testa criação de novo alarme quando não existe ativo
  - Testa atualização de alarme existente quando já existe ativo do mesmo tipo
  - Testa preservação de isRead ao atualizar
  - Testa chamada correta dos repositórios

- `src/data/usecases/list-location-alarm/db-list-location-alarm.test.ts`
  - Testa listagem com paginação
  - Testa aplicação de filtros
  - Testa cálculo de totalPages
  - Testa chamada correta do repositório

- `src/data/usecases/load-location-alarm/db-load-location-alarm.test.ts`
  - Testa carregamento de alarme existente
  - Testa retorno null quando não encontrado
  - Testa chamada correta do repositório

- `src/data/usecases/end-location-alarm/db-end-location-alarm.test.ts`
  - Testa finalização de alarme
  - Testa preservação de isRead
  - Testa chamada correta do repositório

- `src/data/usecases/update-location-alarm-read-status/db-update-location-alarm-read-status.test.ts`
  - Testa atualização de isRead
  - Testa chamada correta do repositório

- `src/data/usecases/count-active-unread-location-alarms/db-count-active-unread-location-alarms.test.ts`
  - Testa contagem de alarmes ativos não lidos
  - Testa filtro por contractId
  - Testa chamada correta do repositório

### Padrões de Teste

- Usar stubs/mocks para dependências (repositórios, use cases)
- Usar helpers `makeSut()`, `makeFakeRequest()`, `makeLocationAlarmModel()` seguindo padrão do projeto
- Testar casos de sucesso, validações, erros e isolamento de dados
- Usar `describe` e `test` do Jest
- Seguir estrutura: helpers → sut → testes organizados por funcionalidade

## Observações Técnicas

- Arrays (`basketIds`, `teamNames`) são armazenados como `String[]` no Prisma
- Query parameters são acessados via `httpRequest.params` (mesclados com `req.query` no adapter)
- Segue padrão de logging com `LogControllerDecorator` nas factories
- Testes unitários seguem padrão estabelecido no projeto (ver `list-material-controller.test.ts` e `db-check-shift-started.test.ts` como referência)
- Testes existentes NUNCA devem ser alterados (regra do projeto)

