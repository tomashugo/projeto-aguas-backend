# Sistema de Tipos de Usuário

Este documento explica como funciona o sistema de tipos de usuário implementado no backend.

## Tipos de Usuário

### 1. **ADMIN** - Usuário Administrativo (PADRÃO)

- **Acesso**: Painel de controle administrativo
- **Funcionalidades**: Gerenciamento completo do sistema
- **Endpoints**: Todos os endpoints existentes no sistema
- **Padrão**: Todos os usuários são ADMIN por padrão

### 2. **OPERATIONAL** - Usuário Operacional

- **Acesso**: Aplicativo do sistema (futuro)
- **Funcionalidades**: Operações do dia a dia (futuro)
- **Endpoints**: Endpoints específicos para operacionais (a serem criados)

## Middlewares de Controle de Acesso

### `auth`

- Verifica se o usuário está autenticado
- Carrega informações do usuário no `req.params`

### `adminAuth`

- Verifica se o usuário é do tipo ADMIN
- **TODOS os endpoints existentes** agora requerem este middleware

### `rootAuth`

- Verifica se o usuário é root (`root: true`)
- Acesso apenas para super administradores

## Estrutura Atual dos Endpoints

### Endpoints Públicos

- `POST /login` - Login (sem autenticação)

### Endpoints Administrativos (requerem `auth` + `adminAuth`)

- `POST /signup` - Criar conta
- `GET /load-account` - Carregar conta atual

### Endpoints Root (requerem `auth` + `adminAuth` + `rootAuth`)

- `GET /list-accounts` - Listar todas as contas
- `GET /load-account-by-id/:id` - Carregar conta por ID

## Estrutura do Banco de Dados

### Campo `userType` na tabela `accounts`

- **Tipo**: String
- **Valores**: "ADMIN" ou "OPERATIONAL"
- **Padrão**: "ADMIN" (todos os usuários existentes)

## Migração

### 1. Executar migração do banco

```bash
npx prisma migrate dev --name add-user-type
```

### 2. Executar script de migração de dados

```bash
npx ts-node scripts/migrate-user-types.ts
```

## Criação de Contas

### Conta Administrativa (padrão)

```typescript
const accountData = {
  name: "João Admin",
  email: "joao@empresa.com",
  password: "senha123",
  userType: UserType.ADMIN, // ou omitir (padrão)
};
```

### Conta Operacional (futuro)

```typescript
const accountData = {
  name: "Maria Operacional",
  email: "maria@empresa.com",
  password: "senha123",
  userType: UserType.OPERATIONAL,
};
```

### Conta Root (Super Admin)

```typescript
const accountData = {
  name: "Super Admin",
  email: "admin@empresa.com",
  password: "senha123",
  root: true,
  userType: UserType.ADMIN, // Root sempre é ADMIN
};
```

## Respostas de Erro

### 401 - Não Autenticado

```json
{
  "msg": "Token ausente ou mal formado"
}
```

### 403 - Acesso Negado (não é ADMIN)

```json
{
  "msg": "Acesso negado. Apenas usuários administrativos podem acessar este recurso."
}
```

### 403 - Acesso Negado (não é root)

```json
{
  "msg": "Acesso negado. Apenas usuários root podem acessar este recurso."
}
```

## Hierarquia de Acesso

1. **Root** (root: true + userType: "ADMIN") - Acesso total ao sistema
2. **Admin** (userType: "ADMIN") - Acesso a todos os endpoints existentes
3. **Operational** (userType: "OPERATIONAL") - Acesso apenas a endpoints operacionais (futuro)

## Próximos Passos

1. **Executar migração do banco**
2. **Executar script de migração**
3. **Criar endpoints específicos para usuários OPERATIONAL**
4. **Implementar lógica de negócio diferenciada por tipo de usuário**

## Exemplo de Uso em Controllers

```typescript
export class ExampleController implements Controller {
  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    const userType = httpRequest.params.userType;
    const isRoot = httpRequest.params.root === "true";

    // Lógica baseada no tipo de usuário
    if (userType === "ADMIN") {
      // Lógica para administradores
    } else if (userType === "OPERATIONAL") {
      // Lógica para usuários operacionais
    }

    return ok({ userType, isRoot });
  }
}
```

## Status Atual

✅ **Implementado:**

- Enum UserType
- Campo userType no modelo Account
- Schema do banco atualizado
- Middleware adminAuth
- Todos os endpoints existentes restritos a ADMIN
- Script de migração
- Documentação

🔄 **Próximos passos:**

- Executar migração do banco
- Executar script de migração
- Criar endpoints para usuários OPERATIONAL
- Implementar lógica específica por tipo de usuário
