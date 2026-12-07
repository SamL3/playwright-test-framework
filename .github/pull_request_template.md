## What and why

<!-- One or two sentences. Link the ticket if there is one. -->

## Type of change

- [ ] New tests
- [ ] Framework change (core / api / ui / perf / db)
- [ ] Test data / config only
- [ ] Docs / tooling

## Checklist

- [ ] `npm run typecheck` and `npm run lint` pass
- [ ] Tests are tagged (`@smoke`, `@regression`, `@api`, `@ui` ...)
- [ ] Test files contain only tests; data is in `test-data/`
- [ ] Tests reach pages, flows and services through fixtures (no direct page-object imports)
- [ ] Data created by a test is removed with `cleanup.add(...)`
- [ ] No secrets, tokens or personal data committed
- [ ] If a layer boundary changed, `docs/ARCHITECTURE.md` is updated
