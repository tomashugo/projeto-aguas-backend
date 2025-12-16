---
name: Fix TypeScript Build Errors
overview: Corrigir 72 erros de TypeScript em 29 arquivos, causados principalmente por configurações estritas do tsconfig (exactOptionalPropertyTypes, noUncheckedIndexedAccess) e tipos mal definidos em catch blocks e funções helper.
todos:
  - id: fix-server-error
    content: Corrigir ServerError.stack com exactOptionalPropertyTypes
    status: completed
  - id: fix-notfound-calls
    content: Adicionar argumento Error nas chamadas notFound()
    status: completed
  - id: fix-catch-blocks
    content: Adicionar 'as Error' nos 13 catch blocks dos controllers
    status: completed
  - id: fix-mongo-repos
    content: Adicionar verificações/assertions nos 8 repositórios MongoDB
    status: completed
  - id: fix-attachments-middleware
    content: Corrigir callback multer e verificações de file undefined
    status: completed
  - id: fix-route-adapter
    content: Ajustar tipo files no express-route-adapter
    status: completed
  - id: fix-team-locations
    content: Corrigir tipos no ListTeamLocationsController
    status: completed
  - id: fix-consumer-unit-repo
    content: Corrigir filter de entries no PostgreSQL repository
    status: completed
  - id: fix-download-controller
    content: Adicionar verificação de array access
    status: completed
  - id: verify-build
    content: Executar npm run build e verificar se todos erros foram corrigidos
    status: completed
---

# Correção dos Erros de Build TypeScript

## Resumo dos Problemas

Os 72 erros se dividem em 6 categorias principais:

### 1. Catch blocks com tipo `unknown` (13 arquivos)

Controllers chamando `serverError(error)` onde `error` é `unknown` (comportamento padrão do TypeScript strict).

**Solução:** Adicionar cast `as Error` em cada catch block afetado.

Arquivos:

- [src/presentation/controllers/filter/filter-controller.ts](src/presentation/controllers/filter/filter-controller.ts) (linha 84)
- [src/presentation/controllers/filter/edit-filter-controller.ts](src/presentation/controllers/filter/edit-filter-controller.ts)
- [src/presentation/controllers/filter/delete-filter-controller.ts](src/presentation/controllers/filter/delete-filter-controller.ts)
- [src/presentation/controllers/filter/list-filter-controller.ts](src/presentation/controllers/filter/list-filter-controller.ts)
- [src/presentation/controllers/filter/load-filter-controller.ts](src/presentation/controllers/filter/load-filter-controller.ts)
- [src/presentation/controllers/base-clients/item-count-base-clients.ts](src/presentation/controllers/base-clients/item-count-base-clients.ts)
- [src/presentation/controllers/base-filter/load-base-filter.ts](src/presentation/controllers/base-filter/load-base-filter.ts)
- [src/presentation/controllers/download/download-controller.ts](src/presentation/controllers/download/download-controller.ts)
- [src/presentation/controllers/download/download-multi-router-controller.ts](src/presentation/controllers/download/download-multi-router-controller.ts)
- [src/presentation/controllers/download/download-sobras-controller.ts](src/presentation/controllers/download/download-sobras-controller.ts)
- [src/presentation/controllers/multi-router/list-multi-router.ts](src/presentation/controllers/multi-router/list-multi-router.ts)
- [src/presentation/controllers/upload/list-uploads-controller.ts](src/presentation/controllers/upload/list-uploads-controller.ts)
- [src/presentation/controllers/upload/list-valid-uploads-controller.ts](src/presentation/controllers/upload/list-valid-uploads-controller.ts)

### 2. `notFound()` sem argumento (2 arquivos)

A função `notFound` requer um `Error`, mas está sendo chamada sem argumentos.

**Solução:** Passar um erro padrão: `notFound(new Error('Not found'))`

Arquivos:

- [src/presentation/controllers/account/load-account-by-id-controller.ts](src/presentation/controllers/account/load-account-by-id-controller.ts) (linha 18)
- [src/presentation/controllers/upload/load-upload-by-id-controller.ts](src/presentation/controllers/upload/load-upload-by-id-controller.ts) (linha 19)

### 3. MongoDB collection possivelmente undefined (8 arquivos)

`MongoHelper.getCollection()` retorna `Collection | undefined`, mas os métodos são chamados diretamente.

**Solução:** Adicionar verificação ou non-null assertion (`!`) após garantir que a conexão existe.

Arquivos principais:

- [src/infra/db/mongodb/account/account-mongo-repository.ts](src/infra/db/mongodb/account/account-mongo-repository.ts)
- [src/infra/db/mongodb/filter/filter-mongo-repository.ts](src/infra/db/mongodb/filter/filter-mongo-repository.ts)
- [src/infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository.ts](src/infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository.ts)
- E outros repositórios MongoDB

### 4. `exactOptionalPropertyTypes` e tipos (4 arquivos)

Propriedades opcionais não podem receber `undefined` explicitamente.

**Soluções:**

- [src/presentation/errors/server-error.ts](src/presentation/errors/server-error.ts): Usar `this.stack = stack ?? undefined` ou verificar antes de atribuir
- [src/main/adapters/express/express-route-adapter.ts](src/main/adapters/express/express-route-adapter.ts): Ajustar tipo de `files`
- [src/presentation/controllers/app/list-team-locations-controller.ts](src/presentation/controllers/app/list-team-locations-controller.ts): Construir objeto condicionalmente
- [src/infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository.ts](src/infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository.ts): Ajustar filter de entries

### 5. Multer callback e middleware (1 arquivo)

**Arquivo:** [src/main/middlewares/attachments-upload-middleware.ts](src/main/middlewares/attachments-upload-middleware.ts)

**Problemas:**

- Callback de `filename` espera 2 args, recebendo 1 no catch
- `file` possivelmente undefined no loop

**Soluções:**

- Passar filename vazio no erro: `cb(error as Error, '')`
- Adicionar verificação `if (!file) continue`

### 6. Outros erros menores

- **bcrypt import:** Verificar se precisa de `import * as bcrypt` ou ajuste no esModuleInterop
- **download-controller.ts:** Array access com `noUncheckedIndexedAccess` - adicionar verificação `if (files[i])`

## Ordem de Execução

1. Corrigir helpers e erros base primeiro (server-error.ts)
2. Corrigir MongoHelper ou adicionar assertions nos repositórios
3. Corrigir os controllers com catch blocks
4. Corrigir middlewares e adapters
5. Verificar build final

