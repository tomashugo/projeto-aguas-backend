<!-- bfafe4dc-123c-437e-91af-5e3195a87d36 f6089375-8b4f-4f10-ba9e-29109efc27a5 -->

# Liberar /api/list-status para ADMIN ou ROOT

## O que será feito

- Criar um middleware `adminOrRootAuth` que permite acesso quando o usuário for ADMIN ou ROOT.
- Exportar o middleware no índice de middlewares.
- Alterar a rota `GET /list-status` para usar `adminOrRootAuth` ao invés de `rootAuth` (mantendo `auth`). Demais rotas de status permanecem como ROOT apenas.

## Arquivos afetados

- `src/main/middlewares/admin-or-root-auth.ts` (novo)
- `src/main/middlewares/index.ts` (exportar)
- `src/main/routes/status-routes.ts` (trocar middleware da rota)

## Snippets essenciais

- Middleware (essência):

```ts
export const adminOrRootAuth = async (req, res, next) => {
  const { root, userType } = req.params;
  if (root === "true" || userType === UserType.ADMIN) return next();
  return res
    .status(403)
    .json({ msg: "Acesso negado. Apenas usuários root ou administrativos." });
};
```

- Rota (`src/main/routes/status-routes.ts`):

```ts
router.get(
  "/list-status",
  auth,
  adminOrRootAuth,
  adaptRoute(makeListStatusController())
);
```

## Considerações

- `auth` já popula `req.params.root` e `req.params.userType`, então o novo middleware depende apenas de `auth` antes dele.
- Não altera comportamento de outras rotas de status.

### To-dos

- [ ] Criar middleware adminOrRootAuth permitindo ADMIN ou ROOT
- [ ] Exportar adminOrRootAuth em src/main/middlewares/index.ts
- [ ] Trocar rootAuth por adminOrRootAuth em GET /list-status
