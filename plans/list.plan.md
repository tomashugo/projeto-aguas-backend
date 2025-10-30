<!-- feb4627d-2fb7-4b32-a70b-b4a4bb16228d c00e53a5-75f6-485a-8ef8-6b7c248add45 -->
### Add monthlyCost to /list-team skill when not null

#### Files to change

- `src/infra/db/postgresql/team/team-postgresql-repository.ts`
- `src/presentation/controllers/team/list-team-controller.ts`

#### Steps

1. Update repository include to fetch monthlyCost

- In `TeamPostgresqlRepository.list`, extend Prisma include to:
 - `skill: { select: { name: true, monthlyCost: true } }`
- Keep `contract` selection unchanged.

2. Conditionally serialize monthlyCost in controller

- In `ListTeamController.handle`, after fetching `teams`, map them so that:
 - If `team.skill?.monthlyCost === null` or `team.skill` is undefined, omit `monthlyCost` from `skill` in the returned object.
 - Otherwise include `monthlyCost` alongside `name`.
- Return `{ teams }` with transformed items.

3. Keep response shape intact for other fields

- Do not alter any other properties (`id`, `identifier`, `contract`, etc.).

#### Example transformation (conceptual)

- Input from repo: `skill: { name: 'Serviços Leves', monthlyCost: null }`
- Output: `skill: { name: 'Serviços Leves' }`
- Input from repo: `skill: { name: 'Serviços Leves', monthlyCost: 1234 }`
- Output: `skill: { name: 'Serviços Leves', monthlyCost: 1234 }`

### To-dos

- [ ] Include monthlyCost in Prisma select for team.skill
- [ ] Map teams to omit skill.monthlyCost when null