# Add Optional Geometry Field to ServiceBasket Model

## Overview

Add an optional `geometry` field to store route geometry (polyline encoded) returned by VROOM. This allows plotting complete routes on Google Maps. The geometry is stored as a polyline encoded string which is compact and efficient.

## Changes Made

### 1. Prisma Schema Updated

**File**: `prisma/schema.prisma`

Added the optional `geometry` field to the `ServiceBasket` model after `distance`:

```prisma
geometry    String?  // Geometria da rota em formato Polyline encoded do VROOM
```

### 2. Domain Model Updated

**File**: `src/domain/models/service-basket.ts`

Added `geometry` field to `ServiceBasketModel` interface:

```typescript
geometry: string | null;
```

### 3. Routing Interfaces Updated

**File**: `src/domain/usecases/route-multi-skill.ts`

Added `geometry` to `SimplifiedRoute` interface:

```typescript
export interface SimplifiedRoute {
  vehicle: string;
  distance: number;
  steps: SimplifiedStep[];
  geometry?: string;
}
```

### 4. Route Multi-Skill Use Case Updated

**File**: `src/data/usecases/route-multi-skill/db-route-multi-skill.ts`

Updated the transformation logic to include `geometry` in the simplified routes:

```typescript
const simplifiedRoutes = transformedRoutes.map((route: any) => ({
  vehicle: route.vehicle,
  distance: route.distance,
  steps: route.steps.map((step: any) => { ... }),
  geometry: route.geometry,
}));
```

### 5. Service Basket Creation Script Updated

**File**: `scripts/create-service-baskets.ts`

Updated the service basket creation to include geometry from route:

```typescript
const serviceBasket = await tx.serviceBasket.create({
  data: {
    plannedDate: plannedDate,
    distance: route.distance,
    geometry: route.geometry, // Geometry polyline encoded from vroom route
    accountId: null,
    contractId: contractId,
    teamId: teamId,
  } as any,
});
```

### 6. Migration Created

**Migration**: `20251031225630_add_geometry_to_service_basket`

Created and applied migration to add `geometry TEXT` column to `service_baskets` table.

## Files Automatically Impacted (via Prisma Client)

The following repositories and controllers will automatically return the new `geometry` field after Prisma Client regeneration:

- `src/infra/db/postgresql/service-basket/service-basket-postgresql-repository.ts`
- `src/presentation/controllers/service-basket/load-service-basket-by-id-controller.ts`
- `src/presentation/controllers/service-basket/list-service-basket-controller.ts`
- `src/presentation/controllers/app/load-service-basket-controller.ts`
- `src/presentation/controllers/app/load-service-basket-by-date-controller.ts`

## Notes

- The field is optional (`String?`) so existing records won't be affected
- Geometry is stored as polyline encoded string (VROOM's format)
- Polyline encoding is compact and efficient for storage
- Decoding can be done on the frontend when needed for plotting on Google Maps
- All API responses will automatically include the `geometry` field after Prisma Client regeneration
- No breaking changes for existing functionality
- VROOM is configured with `geometry: true` to return route geometry

## Usage

The geometry can be decoded on the frontend using libraries like `@mapbox/polyline` or directly with Google Maps API:

```javascript
// Using Google Maps API
const path = google.maps.geometry.encoding.decodePath(serviceBasket.geometry);
```

