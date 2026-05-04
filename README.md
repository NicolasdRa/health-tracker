# Health Tracker

Personal, local-first lab-result tracker. Ingests blood/urine PDFs via Claude,
stores biomarkers in SQLite, graphs evolution over time.

See [PRD.md](./PRD.md) for the full product spec.

## Quick start

```bash
pnpm install
pnpm db:migrate
pnpm db:seed          # seeds ~90 biomarkers (English canonical + aliases)
pnpm dev              # http://localhost:3000
```

## Ingesting a lab PDF

**Preferred flow** — via Claude in chat:

1. Attach the PDF in your Claude Code session.
2. Ask Claude: _"ingest this lab PDF into health-tracker"_.
3. Claude parses the PDF and POSTs a structured payload to
   `POST /api/tests/ingest`. The dashboard updates on next refresh.

**Manual flow** — if you already have a structured JSON payload:

```bash
npx tsx scripts/ingest-file.ts data/my-test.json
```

Payload schema is defined in [`src/lib/ingest-schema.ts`](src/lib/ingest-schema.ts).

## Scripts

| Command            | What it does                                  |
| ------------------ | --------------------------------------------- |
| `pnpm dev`         | Start SolidStart dev server on `:3000`        |
| `pnpm build`       | Production build (Node server preset)         |
| `pnpm start`       | Run the production build                      |
| `pnpm typecheck`   | `tsc --noEmit`                                |
| `pnpm db:generate` | Generate a Drizzle migration from `schema.ts` |
| `pnpm db:migrate`  | Apply migrations to `./data/health.db`        |
| `pnpm db:seed`     | Upsert the biomarker catalog                  |
| `pnpm db:studio`   | Open Drizzle Studio (DB browser)              |

## Privacy

All data stays in `./data/health.db` (gitignored). No cloud sync, no
telemetry, no network calls from the running app.
