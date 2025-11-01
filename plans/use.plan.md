<!-- 8025c0c8-0ea5-4b57-af9a-aae9322b097b 53cda299-280b-498c-aba3-98306fa08099 -->
# Update signup to honor userType from payload

### What will change

- Pass `userType` from request body in `SignUpController` to `AddAccount.add(...)`.
- Add an optional validation to accept only `ADMIN` or `OPERATIONAL` if `userType` is provided.
- Keep repository fallbacks (`?? "ADMIN"`) as-is to default when the payload omits `userType`.

### Files to edit/create

- Edit `src/presentation/controllers/signup/signup.ts`
- Extract `userType` from `httpRequest.body` and include it in the `add` call.
- Edit `src/main/factories/signup/signup-validation-factory.ts`
- Append a new optional validator for `userType` (if present, must be one of `ADMIN`, `OPERATIONAL`).
- Add `src/presentation/helpers/validators/one-of-validation.ts`
- Generic validator: if field exists, ensure value is in allowed list; otherwise pass.

### Key snippets

- Controller addition (concise):
- Add `userType` to destructuring and include in payload: `{ ..., userType: newUserUserType }`.
- Validator behavior:
- If `!Object.keys(input).includes(field)`: return null (optional)
- Else if `!allowed.includes(value)`: return `new InvalidParamError(field)`

### Why this works

- Controller now forwards `userType` when provided.
- Repos already respect incoming `userType` and fallback to `"ADMIN"` when `undefined`.
- Validation prevents invalid values without making `userType` mandatory.

### To-dos

- [ ] Pass userType from body into AddAccount in SignUpController
- [ ] Create OneOfValidation to validate optional field values
- [ ] Use OneOfValidation(USER_TYPES) in signup-validation-factory