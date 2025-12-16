---
name: Check Shift Started Endpoint
overview: Criar endpoint GET /app/check-shift-started/:accountId/:date que verifica se o usuário iniciou o turno (tem service-basket vinculada na data) e retorna boolean + dados da cesta.
todos:
  - id: domain-usecase
    content: Criar interface CheckShiftStarted em src/domain/usecases/
    status: pending
  - id: data-protocol
    content: Criar interface CheckShiftStartedRepository em src/data/protocols/db/service-basket/
    status: pending
  - id: data-usecase
    content: Criar DbCheckShiftStarted em src/data/usecases/check-shift-started/
    status: pending
  - id: infra-repo
    content: Adicionar método checkShiftStarted no ServiceBasketPostgresqlRepository
    status: pending
  - id: controller
    content: Criar CheckShiftStartedController em src/presentation/controllers/app/
    status: pending
  - id: factory
    content: Criar factory makeCheckShiftStartedController em src/main/factories/app/
    status: pending
  - id: route
    content: Adicionar rota GET /app/check-shift-started em app-routes.ts
    status: pending
  - id: test-usecase
    content: Criar testes unitários para DbCheckShiftStarted
    status: pending
  - id: test-controller
    content: Criar testes unitários para CheckShiftStartedController
    status: pending
---

# Endpoint para Verificar Início de Turno

## Estrutura do Endpoint

- **Rota**: `GET /app/check-shift-started/:accountId/:date`
- **Auth**: `auth` + `operationalAuth` (mesmo padrão dos outros endpoints do app)
- **Resposta**: `{ shiftStarted: boolean, serviceBasket: ServiceBasketModel | null }`

## Arquivos a Criar

### 1. Domain - Interface do UseCase
Criar `src/domain/usecases/check-shift-started.ts`:

```typescript
export interface CheckShiftStartedResult {
  shiftStarted: boolean;
  serviceBasket: ServiceBasketModel | null;
}

export interface CheckShiftStarted {
  check(accountId: string, date: Date): Promise<CheckShiftStartedResult>;
}
```

### 2. Data - Protocolo do Repositório
Criar `src/data/protocols/db/service-basket/check-shift-started-repository.ts`:

```typescript
export interface CheckShiftStartedRepository {
  checkShiftStarted(accountId: string, date: Date): Promise<ServiceBasketModel | null>;
}
```

### 3. Data - Implementação do UseCase
Criar `src/data/usecases/check-shift-started/db-check-shift-started.ts`:

- Usa o repositório para buscar service-basket por accountId e date
- Retorna `{ shiftStarted: true, serviceBasket }` se encontrar
- Retorna `{ shiftStarted: false, serviceBasket: null }` se não encontrar

### 4. Infra - Implementação do Repositório
Adicionar método `checkShiftStarted` em [service-basket-postgresql-repository.ts](src/infra/db/postgresql/service-basket/service-basket-postgresql-repository.ts):

```typescript
async checkShiftStarted(accountId: string, date: Date): Promise<ServiceBasketModel | null> {
  return await prisma.serviceBasket.findFirst({
    where: { accountId, plannedDate: { equals: date } },
    include: { orders: {...}, team: true }
  });
}
```

### 5. Presentation - Controller
Criar `src/presentation/controllers/app/check-shift-started-controller.ts`:

- Recebe `accountId` e `date` dos params
- Valida e parseia a data
- Chama o usecase
- Retorna `ok({ shiftStarted, serviceBasket })`

### 6. Main - Factory
Criar `src/main/factories/app/check-shift-started-factory.ts`:

- Instancia repositório e usecase
- Retorna controller com decorator de log

### 7. Main - Rota
Adicionar em [app-routes.ts](src/main/routes/app-routes.ts):

```typescript
router.get(
  "/app/check-shift-started/:accountId/:date",
  auth,
  operationalAuth,
  adaptRoute(makeCheckShiftStartedController())
);
```

## Testes Unitários

### Teste do UseCase
Criar `src/data/usecases/check-shift-started/db-check-shift-started.test.ts`:

Cenários:
1. Retorna `shiftStarted: true` quando existe service-basket para o accountId e date
2. Retorna `shiftStarted: false` quando não existe service-basket
3. Propaga erro do repositório

### Teste do Controller
Criar `src/presentation/controllers/app/check-shift-started-controller.test.ts`:

Cenários:
1. Retorna 200 com `shiftStarted: true` quando turno iniciado
2. Retorna 200 com `shiftStarted: false` quando turno não iniciado
3. Retorna 400 para data inválida
4. Retorna 500 para erro do servidor
