<!-- 107ce336-75be-4c98-8b54-442bdf64d280 bffcae03-c2ab-4c99-98f0-280267ec1164 -->
# Add monthlyCost to Skill everywhere

## Scope

- Add `monthlyCost` to `Skill` in `prisma/schema.prisma` as Decimal nullable.
- Generate and apply Prisma migration (developer will run).
- Faça tudo dentro do prisma, não fazer atualização no banco diretamente.
- Update domain model and use cases to include `monthlyCost`.
- Update repository to read/write `monthlyCost`.
- Update controllers and factories to accept optional `monthlyCost` on create/edit and return it on list/load/edit.
- Ensure serialization returns numeric value (align with existing pattern like `ServiceType.estimatedCost`).

## Design decisions

- Prisma: `monthlyCost Decimal? @db.Decimal(12, 2)` (nullable, no default), suitable for values like 20530.21.
- API: `monthlyCost` is optional on create/edit; returned in all responses that include skills.
- TypeScript types: use `number | null` in domain models/use cases.

## Files to modify

- prisma/schema.prisma: add column to `model Skill`
- src/domain/models/skill.ts: add `monthlyCost: number | null`
- src/domain/usecases/create-skill.ts: add optional `monthlyCost?: number | null`
- src/domain/usecases/edit-skill.ts: uses `SkillModel` so no extra type; controller validation allows optional `monthlyCost`
- src/infra/db/postgresql/skill/skill-postgresql-repository.ts: pass/read `monthlyCost` in create, list, load, edit
- src/presentation/controllers/skill/create-skill-controller.ts: accept optional `monthlyCost`
- src/presentation/controllers/skill/edit-skill-controller.ts: allow/edit `monthlyCost` if provided
- src/presentation/controllers/skill/list-skill-controller.ts: no change needed aside from type compatibility
- src/presentation/controllers/skill/load-skill-controller.ts: no change needed aside from type compatibility

## API changes

- POST /create-skill: body may include `monthlyCost` (optional). Response includes it.
- PUT /edit-skill: body may include `monthlyCost` (optional). Response includes it.
- GET /list-skill and GET /load-skill/:id: responses include `monthlyCost`.

## Migration

- After editing schema, run:
```bash
npx prisma migrate dev -n add-monthly-cost-to-skill
```


## Minimal test plan

- Create a skill without `monthlyCost` → persists null, returns null.
- Create with `monthlyCost: 20530.21` → persists and returns number.
- Edit to set/unset `monthlyCost` → updates correctly.
- List/load endpoints include `monthlyCost`.

### To-dos

- [ ] Add monthlyCost Decimal? to Skill in prisma/schema.prisma
- [ ] Add monthlyCost to src/domain/models/skill.ts as number|null
- [ ] Add monthlyCost to create-skill input as optional
- [ ] Handle monthlyCost in create/list/load/edit repo methods
- [ ] Accept/return monthlyCost in create/edit controllers
- [ ] Generate and apply Prisma migration