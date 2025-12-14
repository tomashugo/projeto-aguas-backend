---
name: Sistema de Captura de Localização de Equipes
overview: Implementar sistema completo de captura e consulta de localização das equipes logadas no app, incluindo tabela no banco de dados, endpoints POST para salvar localização e GET para consultar localizações.
todos:
  - id: "1"
    content: Adicionar modelo TeamLocation ao schema.prisma e criar migration via 'npx prisma migrate dev' (sem executar SQL diretamente)
    status: pending
  - id: "2"
    content: Criar domain model e interfaces de use cases (create, list, load-latest)
    status: pending
    dependencies:
      - "1"
  - id: "3"
    content: Criar protocolos de repositório na camada Data
    status: pending
    dependencies:
      - "2"
  - id: "4"
    content: Implementar use cases na camada Data
    status: pending
    dependencies:
      - "3"
  - id: "5"
    content: Implementar TeamLocationPostgresqlRepository com validações
    status: pending
    dependencies:
      - "4"
  - id: "6"
    content: Criar controllers na camada Presentation
    status: pending
    dependencies:
      - "5"
  - id: "7"
    content: Criar factories para os controllers
    status: pending
    dependencies:
      - "6"
  - id: "8"
    content: Adicionar rotas em app-routes.ts
    status: pending
    dependencies:
      - "7"
---

# Sistema de Captura de Localização de Equipes

## Visão Geral

Implementação de um sistema completo para capturar e consultar a localização das equipes que estão logadas no APP. O sistema permitirá que o app envie periodicamente a localização (latitude, longitude e timestamp) e também consultar essas localizações.

## Arquitetura

O sistema seguirá o padrão Clean Architecture já estabelecido no projeto, com as seguintes camadas:

- **Domain**: Modelos e interfaces de use cases
- **Data**: Implementações dos use cases e protocolos de repositório
- **Infrastructure**: Repositório Prisma para acesso ao banco de dados
- **Presentation**: Controllers para lidar com requisições HTTP
- **Main**: Factories e rotas

## Mudanças no Banco de Dados

### Nova Tabela: `team_locations`

Será criada uma nova tabela no Prisma Schema para armazenar as localizações:

```prisma
model TeamLocation {
  id        String   @id @default(uuid())
  accountId String   // ID do usuário (obtido do JWT)
  latitude  Float
  longitude Float
  timestamp DateTime // Timestamp enviado pelo app
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  account   Account  @relation(fields: [accountId], references: [id], onDelete: Cascade)
  
  @@index([accountId])
  @@index([timestamp])
  @@map("team_locations")
}
```

**Relacionamento**: A tabela terá uma relação com `Account` para rastrear qual usuário enviou a localização.

## Endpoints a Criar

### 1. POST `/app/team-location`

- **Descrição**: Endpoint para salvar a localização de uma equipe
- **Autenticação**: `auth` + `operationalAuth`
- **Body**:
  ```json
  {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "timestamp": "2024-01-15T10:30:00Z"
  }
  ```

- **Comportamento**: 
  - O `accountId` será obtido automaticamente do token JWT
  - Valida se latitude e longitude são válidos
  - Salva a localização no banco de dados

### 2. GET `/app/team-locations`

- **Descrição**: Endpoint para listar localizações do usuário logado
- **Autenticação**: `auth` + `operationalAuth`
- **Query Parameters** (opcionais):
  - `startDate`: Data inicial para filtrar (ISO 8601)
  - `endDate`: Data final para filtrar (ISO 8601)
  - `limit`: Limite de resultados (padrão: 100)
- **Comportamento**: 
  - Retorna apenas localizações do usuário logado (accountId do JWT)
  - Suporta filtro por período
  - Ordena por timestamp descendente (mais recentes primeiro)

### 3. GET `/app/team-location/latest`

- **Descrição**: Endpoint para obter a localização mais recente do usuário logado
- **Autenticação**: `auth` + `operationalAuth`
- **Comportamento**: 
  - Retorna a última localização registrada do usuário logado
  - Retorna 404 se não houver localizações

## Estrutura de Arquivos

### Domain Layer

1. **Model**: `src/domain/models/team-location.ts`

   - Interface `TeamLocationModel` com campos: id, accountId, latitude, longitude, timestamp, createdAt, updatedAt

2. **Use Cases**:

   - `src/domain/usecases/create-team-location.ts` - Interface `CreateTeamLocation` com `CreateTeamLocationModel`
   - `src/domain/usecases/list-team-locations.ts` - Interface `ListTeamLocations` 
   - `src/domain/usecases/load-latest-team-location.ts` - Interface `LoadLatestTeamLocation`

### Data Layer

3. **Protocols**:

   - `src/data/protocols/db/team-location/create-team-location-repository.ts`
   - `src/data/protocols/db/team-location/list-team-locations-repository.ts`
   - `src/data/protocols/db/team-location/load-latest-team-location-repository.ts`

4. **Use Cases (Implementações)**:

   - `src/data/usecases/create-team-location/db-create-team-location.ts`
   - `src/data/usecases/list-team-locations/db-list-team-locations.ts`
   - `src/data/usecases/load-latest-team-location/db-load-latest-team-location.ts`

### Infrastructure Layer

5. **Repository**: `src/infra/db/postgresql/team-location/team-location-postgresql-repository.ts`

   - Implementa todos os 3 protocolos de repositório
   - Valida se accountId existe
   - Valida se latitude e longitude estão em ranges válidos (-90 a 90 para latitude, -180 a 180 para longitude)

### Presentation Layer

6. **Controllers**:

   - `src/presentation/controllers/app/create-team-location-controller.ts`
   - `src/presentation/controllers/app/list-team-locations-controller.ts`
   - `src/presentation/controllers/app/load-latest-team-location-controller.ts`

### Factory Layer

7. **Factories**:

   - `src/main/factories/app/create-team-location-factory.ts`
   - `src/main/factories/app/list-team-locations-factory.ts`
   - `src/main/factories/app/load-latest-team-location-factory.ts`

### Routes

8. **Rotas**: Adicionar em `src/main/routes/app-routes.ts`:

   - POST `/app/team-location`
   - GET `/app/team-locations`
   - GET `/app/team-location/latest`

## Validações

- **Latitude**: Deve estar entre -90 e 90
- **Longitude**: Deve estar entre -180 e 180
- **Timestamp**: Deve ser uma data válida
- **AccountId**: Deve existir na tabela Account (validação no repositório)
- **Campos obrigatórios**: latitude, longitude, timestamp

## Migração do Banco de Dados

**IMPORTANTE**: Todas as alterações no banco de dados devem ser feitas exclusivamente via Prisma migrate. Nenhum SQL deve ser executado diretamente no banco de dados para não quebrar o schema.

### Processo de Migração

1. Adicionar o modelo `TeamLocation` ao arquivo `prisma/schema.prisma`
2. Executar o comando de migração do Prisma:
   ```bash
   npx prisma migrate dev --name add_team_locations
   ```

3. O Prisma irá:

   - Gerar automaticamente o arquivo SQL da migration
   - Aplicar a migration ao banco de dados
   - Atualizar o Prisma Client

**Nunca executar SQL diretamente no banco de dados** - sempre usar `prisma migrate dev` ou `prisma migrate deploy` para manter o schema sincronizado.

## Padrões Seguidos

- Clean Architecture com separação de camadas
- Uso de `LogControllerDecorator` para logging
- Middlewares `auth` e `operationalAuth` para segurança
- Validações no repositório seguindo padrão existente
- Tratamento de erros consistente com outros endpoints