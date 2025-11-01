# Adicionar Filtro por Contrato no Endpoint List Material Order

## Resumo

Implementação de filtro condicional no endpoint `/list-material-order` baseado no tipo de usuário (root vs não-root).

## Mudanças Realizadas

### Comportamento do Endpoint `/list-material-order`

#### Usuários Root
- Listam todos os material orders do sistema
- Sem filtro por `contractId`

#### Usuários Não-Root
- Listam apenas material orders onde `materialOrder.order.contract.id` é igual ao `contractId` do usuário
- Filtro automático aplicado no repositório

### Arquivos Modificados

#### Controller
- `src/presentation/controllers/material-order/list-material-order-controller.ts`
  - Extrai `root` e `userContractId` de `httpRequest.params`
  - Passa `isRoot` e `contractId` para o use case

#### Use Case
- `src/domain/usecases/list-material-order.ts`
  - Interface atualizada para aceitar `isRoot?: boolean` e `contractId?: string`
- `src/data/usecases/list-material-order/db-list-material-order.ts`
  - Implementação atualizada para repassar os parâmetros ao repositório

#### Repository
- `src/data/protocols/db/material-order/list-material-order-repository.ts`
  - Interface atualizada para aceitar os novos parâmetros
- `src/infra/db/postgresql/material-order/material-order-postgresql-repository.ts`
  - Lógica de filtro condicional implementada:
    - Se `isRoot === true`: sem filtro adicional (lista tudo)
    - Se `isRoot === false` e `contractId` existe: filtra por `order.contractId === contractId`

## Notas Técnicas

- O middleware `auth` já fornece `root` e `userContractId` em `req.params`
- O filtro é aplicado no nível do Prisma usando relacionamento aninhado (`order: { contractId }`)
- Mantém compatibilidade com filtro opcional por `orderId`

