---
name: Funcionalidade de Checklists
overview: Implementar sistema completo de checklists com templates configuráveis pelo admin, preenchimento pelos usuários operacionais no app, e visualização das respostas pelo painel administrativo.
todos:
  - id: prisma-schema
    content: Adicionar modelos ChecklistTemplate, ChecklistTemplateField, ChecklistResponse e ChecklistFieldResponse ao schema.prisma
    status: completed
  - id: domain-models
    content: Criar modelos de domínio e interfaces de usecases para checklists
    status: completed
    dependencies:
      - prisma-schema
  - id: data-protocols
    content: Criar interfaces de repositório (protocols) para operações de checklist
    status: completed
    dependencies:
      - domain-models
  - id: data-usecases
    content: Implementar usecases de banco de dados (Db*) para checklists
    status: completed
    dependencies:
      - data-protocols
  - id: infra-repository
    content: Implementar ChecklistPostgresqlRepository com todas as operações
    status: completed
    dependencies:
      - data-usecases
  - id: controllers
    content: Criar controllers para endpoints admin e app
    status: completed
    dependencies:
      - infra-repository
  - id: factories-routes
    content: Criar factories e configurar rotas em checklist-routes.ts e app-routes.ts
    status: completed
    dependencies:
      - controllers
  - id: prisma-migrate
    content: Executar migração do Prisma para criar tabelas no banco
    status: completed
    dependencies:
      - factories-routes
---

# Funcionalidade de Checklists

## Visao Geral

Sistema de checklists com tres camadas:

1. **Templates** - Modelos de checklist criados pelo admin com campos configuráveis
2. **Respostas** - Preenchimento pelos usuários operacionais
3. **Visualização** - Consulta das respostas pelo admin

---

## Modelo de Dados (Prisma)

```mermaid
erDiagram
    ChecklistTemplate ||--o{ ChecklistTemplateField : "tem campos"
    ChecklistTemplate ||--o{ ChecklistResponse : "gera respostas"
    ChecklistResponse ||--o{ ChecklistFieldResponse : "tem valores"
    ChecklistTemplateField ||--o{ ChecklistFieldResponse : "responde"
    Contract ||--o{ ChecklistTemplate : "possui"
    Account ||--o{ ChecklistResponse : "preenche"
    Order ||--o{ ChecklistResponse : "vinculada"
    ServiceBasket ||--o{ ChecklistResponse : "vinculada"

    ChecklistTemplate {
        uuid id PK
        string name
        enum triggerMoment
        boolean isRequired
        uuid contractId FK
    }

    ChecklistTemplateField {
        uuid id PK
        uuid checklistTemplateId FK
        string label
        enum fieldType
        string[] options
        int order
    }

    ChecklistResponse {
        uuid id PK
        uuid checklistTemplateId FK
        uuid accountId FK
        uuid orderId FK "nullable"
        uuid serviceBasketId FK "nullable"
        uuid contractId FK
    }

    ChecklistFieldResponse {
        uuid id PK
        uuid checklistResponseId FK
        uuid checklistTemplateFieldId FK
        string value
    }
```

### Enums

- **TriggerMoment**: `SHIFT_START`, `BEFORE_SERVICE`, `AFTER_SERVICE`
- **FieldType**: `BOOLEAN`, `LIST`, `TEXT`

---

## Endpoints

### Painel Administrativo (Admin)

| Metodo | Endpoint | Descricao |

|--------|----------|-----------|

| POST | `/create-checklist-template` | Criar template de checklist |

| GET | `/list-checklist-template` | Listar templates do contrato |

| GET | `/load-checklist-template/:id` | Carregar template por ID |

| PUT | `/edit-checklist-template` | Editar template existente |

| DELETE | `/delete-checklist-template/:id` | Deletar template |

| GET | `/list-checklist-response` | Listar respostas preenchidas |

| GET | `/load-checklist-response/:id` | Carregar resposta detalhada |

### App Operacional

| Metodo | Endpoint | Descricao |

|--------|----------|-----------|

| GET | `/app/list-checklist-template` | Listar templates do contrato por triggerMoment |

| POST | `/app/create-checklist-response` | Enviar resposta de checklist preenchido |---

## Estrutura de Arquivos

### Prisma Migration

- [`prisma/schema.prisma`](prisma/schema.prisma) - Adicionar modelos ChecklistTemplate, ChecklistTemplateField, ChecklistResponse, ChecklistFieldResponse

### Domain Layer

- `src/domain/models/checklist.ts` - Modelos de domínio
- `src/domain/usecases/create-checklist-template.ts`
- `src/domain/usecases/list-checklist-template.ts`
- `src/domain/usecases/load-checklist-template.ts`
- `src/domain/usecases/edit-checklist-template.ts`
- `src/domain/usecases/delete-checklist-template.ts`
- `src/domain/usecases/create-checklist-response.ts`
- `src/domain/usecases/list-checklist-response.ts`
- `src/domain/usecases/load-checklist-response.ts`

### Data Layer (Protocols)

- `src/data/protocols/db/checklist/create-checklist-template-repository.ts`
- `src/data/protocols/db/checklist/list-checklist-template-repository.ts`
- `src/data/protocols/db/checklist/load-checklist-template-repository.ts`
- `src/data/protocols/db/checklist/edit-checklist-template-repository.ts`
- `src/data/protocols/db/checklist/delete-checklist-template-repository.ts`
- `src/data/protocols/db/checklist/create-checklist-response-repository.ts`
- `src/data/protocols/db/checklist/list-checklist-response-repository.ts`
- `src/data/protocols/db/checklist/load-checklist-response-repository.ts`

### Data Layer (Usecases)

- `src/data/usecases/create-checklist-template/db-create-checklist-template.ts`
- `src/data/usecases/list-checklist-template/db-list-checklist-template.ts`
- `src/data/usecases/load-checklist-template/db-load-checklist-template.ts`
- `src/data/usecases/edit-checklist-template/db-edit-checklist-template.ts`
- `src/data/usecases/delete-checklist-template/db-delete-checklist-template.ts`
- `src/data/usecases/create-checklist-response/db-create-checklist-response.ts`
- `src/data/usecases/list-checklist-response/db-list-checklist-response.ts`
- `src/data/usecases/load-checklist-response/db-load-checklist-response.ts`

### Infra Layer

- `src/infra/db/postgresql/checklist/checklist-postgresql-repository.ts` - Repositório unificado

### Presentation Layer

- `src/presentation/controllers/checklist/create-checklist-template-controller.ts`
- `src/presentation/controllers/checklist/list-checklist-template-controller.ts`
- `src/presentation/controllers/checklist/load-checklist-template-controller.ts`
- `src/presentation/controllers/checklist/edit-checklist-template-controller.ts`
- `src/presentation/controllers/checklist/delete-checklist-template-controller.ts`
- `src/presentation/controllers/checklist/list-checklist-response-controller.ts`
- `src/presentation/controllers/checklist/load-checklist-response-controller.ts`
- `src/presentation/controllers/app/list-checklist-template-controller.ts`
- `src/presentation/controllers/app/create-checklist-response-controller.ts`

### Main Layer (Factories)

- `src/main/factories/checklist/create-checklist-template-factory.ts`
- `src/main/factories/checklist/list-checklist-template-factory.ts`
- `src/main/factories/checklist/load-checklist-template-factory.ts`
- `src/main/factories/checklist/edit-checklist-template-factory.ts`
- `src/main/factories/checklist/delete-checklist-template-factory.ts`
- `src/main/factories/checklist/list-checklist-response-factory.ts`
- `src/main/factories/checklist/load-checklist-response-factory.ts`
- `src/main/factories/checklist/index.ts`
- `src/main/factories/app/list-checklist-template-factory.ts`
- `src/main/factories/app/create-checklist-response-factory.ts`

### Routes

- `src/main/routes/checklist-routes.ts` - Rotas administrativas
- [`src/main/routes/app-routes.ts`](src/main/routes/app-routes.ts) - Adicionar rotas do app

---

## Exemplos de Utilizacao dos Endpoints

### 1. POST /create-checklist-template (Admin)

Criar um novo template de checklist.

**Headers:**

```
Authorization: Bearer <token-admin>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "Checklist de Início de Turno",
  "triggerMoment": "SHIFT_START",
  "isRequired": true,
  "fields": [
    {
      "label": "Veículo está limpo?",
      "fieldType": "BOOLEAN",
      "order": 1
    },
    {
      "label": "Nível de combustível",
      "fieldType": "LIST",
      "options": ["Cheio", "3/4", "1/2", "1/4", "Reserva"],
      "order": 2
    },
    {
      "label": "Observações",
      "fieldType": "TEXT",
      "order": 3
    }
  ]
}
```

**Response (201 Created):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Checklist de Início de Turno",
  "triggerMoment": "SHIFT_START",
  "isRequired": true,
  "contractId": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-12-19T10:00:00.000Z",
  "updatedAt": "2025-12-19T10:00:00.000Z",
  "fields": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "label": "Veículo está limpo?",
      "fieldType": "BOOLEAN",
      "options": [],
      "order": 1
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "label": "Nível de combustível",
      "fieldType": "LIST",
      "options": ["Cheio", "3/4", "1/2", "1/4", "Reserva"],
      "order": 2
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440003",
      "label": "Observações",
      "fieldType": "TEXT",
      "options": [],
      "order": 3
    }
  ]
}
```

---

### 2. GET /list-checklist-template (Admin)

Listar todos os templates de checklist do contrato do usuário autenticado.

**Headers:**

```
Authorization: Bearer <token-admin>
```

**Query Parameters (opcionais):**

- `triggerMoment`: Filtrar por momento de ativação (SHIFT_START, BEFORE_SERVICE, AFTER_SERVICE)

**Exemplo:** `GET /list-checklist-template?triggerMoment=SHIFT_START`

**Response (200 OK):**

```json
{
  "checklistTemplates": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Checklist de Início de Turno",
      "triggerMoment": "SHIFT_START",
      "isRequired": true,
      "contractId": "123e4567-e89b-12d3-a456-426614174000",
      "createdAt": "2025-12-19T10:00:00.000Z",
      "updatedAt": "2025-12-19T10:00:00.000Z",
      "fields": [
        {
          "id": "660e8400-e29b-41d4-a716-446655440001",
          "label": "Veículo está limpo?",
          "fieldType": "BOOLEAN",
          "options": [],
          "order": 1
        }
      ]
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440099",
      "name": "Checklist de Finalização",
      "triggerMoment": "AFTER_SERVICE",
      "isRequired": false,
      "contractId": "123e4567-e89b-12d3-a456-426614174000",
      "createdAt": "2025-12-18T10:00:00.000Z",
      "updatedAt": "2025-12-18T10:00:00.000Z",
      "fields": []
    }
  ]
}
```

---

### 3. GET /load-checklist-template/:id (Admin)

Carregar um template de checklist específico por ID.

**Headers:**

```
Authorization: Bearer <token-admin>
```

**Exemplo:** `GET /load-checklist-template/550e8400-e29b-41d4-a716-446655440000`

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Checklist de Início de Turno",
  "triggerMoment": "SHIFT_START",
  "isRequired": true,
  "contractId": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-12-19T10:00:00.000Z",
  "updatedAt": "2025-12-19T10:00:00.000Z",
  "fields": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "label": "Veículo está limpo?",
      "fieldType": "BOOLEAN",
      "options": [],
      "order": 1
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "label": "Nível de combustível",
      "fieldType": "LIST",
      "options": ["Cheio", "3/4", "1/2", "1/4", "Reserva"],
      "order": 2
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440003",
      "label": "Observações",
      "fieldType": "TEXT",
      "options": [],
      "order": 3
    }
  ]
}
```

**Response (404 Not Found):**

```json
{
  "error": "Checklist template not found"
}
```

---

### 4. PUT /edit-checklist-template (Admin)

Editar um template de checklist existente. Os campos são substituídos integralmente.

**Headers:**

```
Authorization: Bearer <token-admin>
Content-Type: application/json
```

**Request Body:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Checklist de Início de Turno - Atualizado",
  "triggerMoment": "SHIFT_START",
  "isRequired": false,
  "fields": [
    {
      "label": "Veículo está limpo e abastecido?",
      "fieldType": "BOOLEAN",
      "order": 1
    },
    {
      "label": "Quilometragem atual",
      "fieldType": "TEXT",
      "order": 2
    }
  ]
}
```

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Checklist de Início de Turno - Atualizado",
  "triggerMoment": "SHIFT_START",
  "isRequired": false,
  "contractId": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-12-19T10:00:00.000Z",
  "updatedAt": "2025-12-19T11:30:00.000Z",
  "fields": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440001",
      "label": "Veículo está limpo e abastecido?",
      "fieldType": "BOOLEAN",
      "options": [],
      "order": 1
    },
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "label": "Quilometragem atual",
      "fieldType": "TEXT",
      "options": [],
      "order": 2
    }
  ]
}
```

---

### 5. DELETE /delete-checklist-template/:id (Admin)

Deletar um template de checklist.

**Headers:**

```
Authorization: Bearer <token-admin>
```

**Exemplo:** `DELETE /delete-checklist-template/550e8400-e29b-41d4-a716-446655440000`

**Response (200 OK):**

```json
{
  "message": "Checklist template deleted successfully"
}
```

**Response (400 Bad Request - com respostas vinculadas):**

```json
{
  "error": "Cannot delete checklist template with existing responses"
}
```

---

### 6. GET /list-checklist-response (Admin)

Listar todas as respostas de checklists preenchidas pelos operacionais do contrato.

**Headers:**

```
Authorization: Bearer <token-admin>
```

**Query Parameters (opcionais):**

- `checklistTemplateId`: Filtrar por template específico
- `accountId`: Filtrar por usuário operacional
- `orderId`: Filtrar por ordem de serviço
- `serviceBasketId`: Filtrar por cesta de serviço
- `startDate`: Data inicial (ISO 8601)
- `endDate`: Data final (ISO 8601)

**Exemplo:** `GET /list-checklist-response?startDate=2025-12-01&endDate=2025-12-31`

**Response (200 OK):**

```json
{
  "checklistResponses": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440000",
      "checklistTemplateId": "550e8400-e29b-41d4-a716-446655440000",
      "checklistTemplate": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Checklist de Início de Turno",
        "triggerMoment": "SHIFT_START"
      },
      "accountId": "990e8400-e29b-41d4-a716-446655440000",
      "account": {
        "id": "990e8400-e29b-41d4-a716-446655440000",
        "name": "João Silva",
        "email": "joao@empresa.com"
      },
      "orderId": null,
      "order": null,
      "serviceBasketId": "aa0e8400-e29b-41d4-a716-446655440000",
      "serviceBasket": {
        "id": "aa0e8400-e29b-41d4-a716-446655440000",
        "plannedDate": "2025-12-19T00:00:00.000Z"
      },
      "contractId": "123e4567-e89b-12d3-a456-426614174000",
      "createdAt": "2025-12-19T08:00:00.000Z",
      "updatedAt": "2025-12-19T08:00:00.000Z"
    }
  ]
}
```

---

### 7. GET /load-checklist-response/:id (Admin)

Carregar uma resposta de checklist com todos os detalhes (incluindo valores dos campos).

**Headers:**

```
Authorization: Bearer <token-admin>
```

**Exemplo:** `GET /load-checklist-response/880e8400-e29b-41d4-a716-446655440000`

**Response (200 OK):**

```json
{
  "id": "880e8400-e29b-41d4-a716-446655440000",
  "checklistTemplateId": "550e8400-e29b-41d4-a716-446655440000",
  "checklistTemplate": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Checklist de Início de Turno",
    "triggerMoment": "SHIFT_START",
    "isRequired": true
  },
  "accountId": "990e8400-e29b-41d4-a716-446655440000",
  "account": {
    "id": "990e8400-e29b-41d4-a716-446655440000",
    "name": "João Silva",
    "email": "joao@empresa.com"
  },
  "orderId": null,
  "order": null,
  "serviceBasketId": "aa0e8400-e29b-41d4-a716-446655440000",
  "serviceBasket": {
    "id": "aa0e8400-e29b-41d4-a716-446655440000",
    "plannedDate": "2025-12-19T00:00:00.000Z",
    "team": {
      "id": "bb0e8400-e29b-41d4-a716-446655440000",
      "identifier": "Equipe 01",
      "carPlate": "ABC-1234"
    }
  },
  "contractId": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-12-19T08:00:00.000Z",
  "updatedAt": "2025-12-19T08:00:00.000Z",
  "fieldResponses": [
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440001",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440001",
      "checklistTemplateField": {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "label": "Veículo está limpo?",
        "fieldType": "BOOLEAN",
        "order": 1
      },
      "value": "true"
    },
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440002",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440002",
      "checklistTemplateField": {
        "id": "660e8400-e29b-41d4-a716-446655440002",
        "label": "Nível de combustível",
        "fieldType": "LIST",
        "order": 2
      },
      "value": "Cheio"
    },
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440003",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440003",
      "checklistTemplateField": {
        "id": "660e8400-e29b-41d4-a716-446655440003",
        "label": "Observações",
        "fieldType": "TEXT",
        "order": 3
      },
      "value": "Veículo em ótimas condições"
    }
  ]
}
```

---

### 8. GET /app/list-checklist-template (App Operacional)

Listar templates de checklist disponíveis para o usuário operacional.

**Headers:**

```
Authorization: Bearer <token-operacional>
```

**Query Parameters (obrigatorio):**

- `triggerMoment`: Momento de ativação (SHIFT_START, BEFORE_SERVICE, AFTER_SERVICE)

**Exemplo:** `GET /app/list-checklist-template?triggerMoment=SHIFT_START`

**Response (200 OK):**

```json
{
  "checklistTemplates": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Checklist de Início de Turno",
      "triggerMoment": "SHIFT_START",
      "isRequired": true,
      "fields": [
        {
          "id": "660e8400-e29b-41d4-a716-446655440001",
          "label": "Veículo está limpo?",
          "fieldType": "BOOLEAN",
          "options": [],
          "order": 1
        },
        {
          "id": "660e8400-e29b-41d4-a716-446655440002",
          "label": "Nível de combustível",
          "fieldType": "LIST",
          "options": ["Cheio", "3/4", "1/2", "1/4", "Reserva"],
          "order": 2
        },
        {
          "id": "660e8400-e29b-41d4-a716-446655440003",
          "label": "Observações",
          "fieldType": "TEXT",
          "options": [],
          "order": 3
        }
      ]
    }
  ]
}
```

---

### 9. POST /app/create-checklist-response (App Operacional)

Enviar resposta de checklist preenchido pelo usuário operacional.

**Headers:**

```
Authorization: Bearer <token-operacional>
Content-Type: application/json
```

**Request Body (para SHIFT_START - vinculado à cesta):**

```json
{
  "checklistTemplateId": "550e8400-e29b-41d4-a716-446655440000",
  "serviceBasketId": "aa0e8400-e29b-41d4-a716-446655440000",
  "orderId": null,
  "fieldResponses": [
    {
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440001",
      "value": "true"
    },
    {
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440002",
      "value": "Cheio"
    },
    {
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440003",
      "value": "Veículo em ótimas condições"
    }
  ]
}
```

**Request Body (para BEFORE_SERVICE/AFTER_SERVICE - vinculado à ordem):**

```json
{
  "checklistTemplateId": "550e8400-e29b-41d4-a716-446655440099",
  "serviceBasketId": null,
  "orderId": "dd0e8400-e29b-41d4-a716-446655440000",
  "fieldResponses": [
    {
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440010",
      "value": "false"
    },
    {
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440011",
      "value": "Cliente não estava presente"
    }
  ]
}
```

**Response (201 Created):**

```json
{
  "id": "880e8400-e29b-41d4-a716-446655440000",
  "checklistTemplateId": "550e8400-e29b-41d4-a716-446655440000",
  "accountId": "990e8400-e29b-41d4-a716-446655440000",
  "orderId": null,
  "serviceBasketId": "aa0e8400-e29b-41d4-a716-446655440000",
  "contractId": "123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2025-12-19T08:00:00.000Z",
  "updatedAt": "2025-12-19T08:00:00.000Z",
  "fieldResponses": [
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440001",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440001",
      "value": "true"
    },
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440002",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440002",
      "value": "Cheio"
    },
    {
      "id": "cc0e8400-e29b-41d4-a716-446655440003",
      "checklistTemplateFieldId": "660e8400-e29b-41d4-a716-446655440003",
      "value": "Veículo em ótimas condições"
    }
  ]
}
```

**Response (400 Bad Request - campos obrigatórios faltando):**

```json
{
  "error": "Missing required field responses"
}
```

**Response (400 Bad Request - vinculação incorreta):**

```json
{
  "error": "SHIFT_START checklists must be linked to a serviceBasketId"
}
```

---

## Regras de Negocio

1. **Isolamento por contrato**: Todos os templates e respostas são filtrados pelo contractId do usuário autenticado (via token de sessão, nunca do body)
2. **Obrigatoriedade configurável**: Campo `isRequired` define se o checklist deve ser preenchido obrigatoriamente
3. **Vinculação correta**: 

   - `SHIFT_START` -> vinculado ao `serviceBasketId`
   - `BEFORE_SERVICE` / `AFTER_SERVICE` -> vinculado ao `orderId`

4. **Não modificar testes existentes**: Seguir regra de `.cursor/rules/regra-de-testes.md`
5. **Segurança**: O contractId sempre vem do token do usuário autenticado, nunca do request body/params