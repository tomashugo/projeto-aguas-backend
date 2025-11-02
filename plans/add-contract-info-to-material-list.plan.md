# Add Contract Information to Material List

## Overview
Updated the materials listing to include contract information (number and contractor name) for both root and non-root users, following the same pattern already implemented for warehouses.

## Problem
Previously, non-root users saw only the contract UUID in the materials table, while root users saw "number - contractor" format. This inconsistency needed to be standardized.

## Solution
Followed the warehouse pattern by:
1. Adding optional contract relation to MaterialModel
2. Including contract data in the material repository list method

## Changes Made

### 1. Domain Model Update
**File**: `src/domain/models/material.ts`

Added optional contract relation:
```typescript
contract?: {
  id: string;
  number: string;
  contractor: string | null;
};
```

### 2. Repository Update
**File**: `src/infra/db/postgresql/material/material-postgresql-repository.ts`

Updated `list()` method to include contract data:
```typescript
include: {
  contract: {
    select: {
      id: true,
      number: true,
      contractor: true,
    },
  },
}
```

## Result
Both root and non-root users now receive materials with contract information included, allowing the frontend to display "number - contractor" consistently for all users.

## Date
2025-01-XX

