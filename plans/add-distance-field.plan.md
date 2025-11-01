<!-- 371a0c3a-fe4f-434e-b1f4-3e9fdab532f5 35e86733-1075-4982-8b85-17b7bee27be9 -->
# Add Optional Distance Field to ServiceBasket Model

## Overview

Add an optional `distance` field to store route distances returned by vroom. This requires updating the Prisma schema, domain models, usecases, routing interfaces, and all API responses that include ServiceBasket data.

## Changes Required

### 1. Update Prisma Schema

**File**: `prisma/schema.prisma`

Add the optional `distance` field to the `ServiceBasket` model after `plannedDate`:

```prisma
distance    Float?   // Distância da rota em metros retornada pelo vroom
```

### 2. Update Domain Model

**File**: `src/domain/models/service-basket.ts`

Add `distance` field to `ServiceBasketModel` interface after `plannedDate`:

```typescript
distance: number | null;
```

### 3. Update Routing Interfaces

**File**: `src/domain/usecases/route-multi-skill.ts`

Add `distance` to `SimplifiedRoute` interface to capture the distance from vroom response:

```typescript
export interface SimplifiedRoute {
  vehicle: string;
  distance: number;  // Distance in meters from vroom
  steps: SimplifiedStep[];
}
```

### 4. Update Route Multi-Skill Use Case

**File**: `src/data/usecases/route-multi-skill/db-route-multi-skill.ts`

Update the transformation logic (around line 161) to include `distance` in the simplified routes:

```typescript
const simplifiedRoutes = transformedRoutes.map((route) => ({
  vehicle: route.vehicle,
  distance: route.distance, // Add distance from vroom
  steps: route.steps.map((step) => { ... })
}));
```

### 5. Update Service Basket Creation Script

**File**: `scripts/create-service-baskets.ts`

Update the service basket creation (around line 149) to include distance from route:

```typescript
const serviceBasket = await tx.serviceBasket.create
({
  data: {
    plannedDate: plannedDate,
    distance: route.distance, // Add distance from vroom route
    accountId: null,
    contractId: contractId,
    teamId: teamId,
  } as any,
});
```

### 6. Generate and Run Migration

Run `npx prisma migrate dev --name add-distance-to-service-basket` to:

- Create migration file
- Apply migration to database
- Regenerate Prisma Client

## Files Impacted (Automatic via Prisma Client)

The following repositories and controllers will automatically return the new `distance` field once Prisma Client is regenerated:

- `src/infra/db/postgresql/service-basket/service-basket-postgresql-repository.ts`
- `src/presentation/controllers/service-basket/load-service-basket-by-id-controller.ts`
- `src/presentation/controllers/service-basket/list-service-basket-controller.ts`
- `src/presentation/controllers/app/load-service-basket-controller.ts`
- `src/presentation/controllers/app/load-service-basket-by-date-controller.ts`

## Notes

- The field is optional (`Float?`) so existing records won't be affected
- Distance is stored in meters (vroom's default unit)
- All API responses will automatically include the `distance` field after Prisma Client regeneration
- No breaking changes for existing functionality

### To-dos

- [ ] Add the optional distance Float field to ServiceBasket model in prisma/schema.prisma
- [x] Generate and run Prisma migration with name add-distance-to-service-basket