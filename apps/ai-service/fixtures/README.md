# Portal mock fixtures (Docker / Render)

Synced from `apps/ecom-portal/src/mocks/fixtures` for `DATA_SOURCE=mock` when the
Docker build context is `apps/ai-service` (Render free root directory).

Refresh before building the image:

```bash
./scripts/sync_fixtures.sh
```

Do not edit these files by hand — change the portal fixtures and re-sync.
