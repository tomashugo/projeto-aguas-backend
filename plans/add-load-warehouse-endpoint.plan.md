# Implementar rota /load-warehouse/:id

Implementação da rota GET `/load-warehouse/:id` que carrega um warehouse por ID com verificação de autorização baseada em contrato.

## Data
2024-12-19

## Implementação

### Arquivos criados

1. **Domain Layer**
   - `src/domain/usecases/load-warehouse.ts` - Interface LoadWarehouse

2. **Data Layer - Protocols**
   - `src/data/protocols/db/warehouse/load-warehouse-repository.ts` - Interface LoadWarehouseRepository

3. **Data Layer - Usecases**
   - `src/data/usecases/load-warehouse/db-load-warehouse.ts` - Implementação DbLoadWarehouse

4. **Infrastructure Layer**
   - Método `load(id: string)` adicionado ao `WarehousePostgresqlRepository` com include do relacionamento `contract`

5. **Presentation Layer**
   - `src/presentation/controllers/warehouse/load-warehouse-controller.ts` - Controller com lógica de autorização

6. **Factory Layer**
   - `src/main/factories/warehouse/load-warehouse-factory.ts` - Factory makeLoadWarehouseController

7. **Routes**
   - Rota `GET /load-warehouse/:id` adicionada em `src/main/routes/warehouse-routes.ts`

### Funcionalidades

- **Autorização por contrato**: Usuários não-root só podem acessar warehouses do mesmo contrato (`userContractId`)
- **Acesso root**: Usuários root podem acessar qualquer warehouse
- **Validação**: Verifica se o ID é fornecido e se o warehouse existe

### Middlewares utilizados

- `auth` - Autenticação do usuário
- `contractAuth` - Autorização baseada em contrato

### Padrões seguidos

- Clean Architecture
- Segue o mesmo padrão de `LoadPlanController` e `LoadServiceBasketByIdController`
- Uso de `LogControllerDecorator` para logging




