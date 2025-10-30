<!-- f305e35a-d2d1-4578-bd0e-c65911fae750 b96af51a-d21e-4075-ba2c-0f57b3ece0d9 -->
# Update Account Model with Contract Information

## Overview

Modify the `AccountModel` to include contract information and update the `/load-account` endpoint to return contract details (number and contractor fields only).

## Changes Required

### 1. Update Domain Model

**File:** `src/domain/models/account.ts`

- Maintain `contractId?: string | null` 
- Add optional `contract` field with a minimal contract interface containing `number` and `contractor`

### 2. Update Repository Layer

**File:** `src/infra/db/postgresql/account/account-postgresql-repository.ts`

- Modify `loadByEmail()` method (line 51-61) to include Prisma's `include` clause for contract relation
- Map the returned contract data to match the updated `AccountModel` interface
- Ensure only `number` and `contractor` fields are included from contract

### 3. Verify Controller Response

**File:** `src/presentation/controllers/login/load-account-by-access-token-controller.ts`

- Confirm the controller already excludes password (line 22) and will automatically include contract data
- No changes needed as it already spreads the account data

### 4. Test the Integration

- The endpoint `/load-account` (GET) uses auth middleware which extracts email from token
- The flow: Controller → UseCase → Repository → Prisma
- Response will include contract object with number and contractor when available

### To-dos

- [ ] Update AccountModel interface to include optional contract object with number and contractor fields
- [ ] Modify loadByEmail method in AccountPostgresqlRepository to include contract relation with Prisma
- [ ] Verify LoadAccountByEmailController properly returns the contract data