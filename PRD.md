# Health Tracker — Product Requirements Document

**Status:** v0.1 · Initial scaffold
**Owner:** Nicolas Di Rago (ndr@nuuk.de)
**Last updated:** 2026-04-20

---

## 1. Vision

A **personal, local-first** health tracker that turns PDF lab reports into a
queryable time-series database and visualises each biomarker's evolution over years of testing.

The key insight is that **Claude parses the PDFs** in the same chat where the
user asks questions. The app is the persistent store and the visualisation
surface; the LLM is the ingestion engine. No OCR pipeline, no hand-copying of
values, no "upload → wait for parser" UX.

## 2. Target user

A single user (the owner). Not multi-tenant. Data stays on-device.

## 3. Non-goals (v1)

- **Not** a medical device. No diagnoses, no dosage suggestions, no clinician-facing workflow.
- **Not** multi-user. No auth, no accounts.
- **Not** cloud-synced. Local SQLite file only.
- **Not** a PDF viewer. We do not need to render the source PDFs back.

## 4. Core workflow

```
 ┌────────────────┐    attach PDF     ┌──────────────────┐    POST JSON    ┌──────────────────┐
 │  User + Claude │ ────────────────▶ │  Claude (chat)   │ ───────────────▶│ SolidStart API   │
 │  (Claude Code) │                   │  parses lab PDF  │                 │ /api/tests/ingest │
 └────────────────┘                   └──────────────────┘                 └────────┬─────────┘
                                                                                     │
                                                                                     ▼
                                                                          ┌──────────────────┐
                                                                          │  SQLite (EAV)    │
                                                                          │  biomarkers /    │
                                                                          │  lab_tests /     │
                                                                          │  measurements    │
                                                                          └────────┬─────────┘
                                                                                   ▼
                                                                          ┌──────────────────┐
                                                                          │  Dashboard +     │
                                                                          │  per-biomarker   │
                                                                          │  SVG graphs      │
                                                                          └──────────────────┘
```

1. User drops a lab PDF into a Claude Code session.
2. Claude extracts biomarker rows (name, value, unit, reference range,
   specimen) into a structured JSON payload.
3. Claude POSTs the payload to `POST /api/tests/ingest` (or runs the local
   script `scripts/ingest-file.ts <path>`).
4. The server validates via Zod, resolves each biomarker name to a canonical
   `biomarkers.id` (matching on slug, then `name`, then `aliases[]`, and
   auto-creating an `uncategorized` entry if truly new), and inserts rows
   atomically in one SQLite transaction.
5. The dashboard and per-biomarker pages pick up the new data on next
   navigation (SolidStart `query` cache is invalidated via `revalidate`).

## 5. Data model

All naming is **English**. German (or any other source-language) terms appear
only in `biomarkers.aliases[]` and are used exclusively for matching during
ingestion.

### Tables

**`biomarkers`** — canonical biomarker catalog (seeded from real panels, grows
automatically when a new biomarker appears in a PDF).

- `id`, `slug`, `name`, `category` (cbc, kidney, liver, lipids, electrolytes,
  urine, hormones, iron, immunology, electrophoresis, inflammation, vitamins,
  diabetes, muscle, proteins, uncategorized)
- `default_unit`, `aliases: text[] (JSON)`, `description`, `created_at`

**`lab_tests`** — one row per PDF / per panel.

- `id`, `sampled_at`, `issued_at`, `lab_name`, `ordering_physician`,
  `source_file`, `notes`, `created_at`

**`measurements`** — one row per biomarker value per test.

- `id`, `test_id`, `biomarker_id`
- `value_numeric: real`, `value_text: text` (either / both — handles
  numeric, qualitative like `negativ`/`Spur`, bounded like `<10.0`, titers
  like `1:<10`)
- `unit`, `ref_low`, `ref_high`, `ref_text`, `flag` (`low` | `normal` |
  `high` | `abnormal`), `specimen` (serum / EDTA blood / urine), `raw_line`
- Unique on `(test_id, biomarker_id)` — prevents duplicate values within a
  single panel.

### Why EAV over wide tables

Every lab panel covers a different subset of biomarkers, and new biomarkers
appear regularly (e.g. PLA2R antibody, Cystatin C, vitamin subtypes). A wide
table would require a schema migration on every novel marker. The EAV model
keeps the schema stable — novelty lives in data, not DDL.

### Heterogeneous values

Three coexisting value shapes appear in the sample PDFs:

| Kind        | Example   | Stored as                                             |
| ----------- | --------- | ----------------------------------------------------- |
| Numeric     | `9490`    | `value_numeric=9490`                                  |
| Qualitative | `negativ` | `value_text='negativ'`                                |
| Bounded     | `<10.0`   | `value_text='<10.0'` (+ numeric if known upper bound) |
| Titer       | `1:<10`   | `value_text='1:<10'`                                  |

Graphs plot `WHERE value_numeric IS NOT NULL`; qualitative values still appear
in the tabular history view.

## 6. API

### `POST /api/tests/ingest`

Request body (validated by `TestIngestInput` in `src/lib/ingest-schema.ts`):

```json
{
  "sampledAt": "2025-05-20T09:11:00+02:00",
  "issuedAt": "2025-05-22T15:37:00+02:00",
  "labName": "MDI Limbach Berlin",
  "orderingPhysician": "Dr. Oliver Staeck",
  "sourceFile": "laborbefund-2025-05.pdf",
  "measurements": [
    {
      "biomarker": "Leukozyten",
      "valueNumeric": 9490,
      "unit": "/µl",
      "refLow": 4000,
      "refHigh": 10990
    },
    {
      "biomarker": "Glukosenachw. i. U.",
      "valueText": "Negativ",
      "refText": "negativ",
      "specimen": "urine"
    },
    { "biomarker": "c-ANCA", "valueText": "1:<10", "refText": "1:<10" }
  ]
}
```

- `biomarker` accepts either a canonical slug or a raw lab name — the server
  resolves to `biomarker_id`.
- Either `valueNumeric` or `valueText` (or both) is required per measurement.
- `flag` is derived server-side if omitted, using `ref_low` / `ref_high`.
- Returns `{ testId, measurements: [{ measurementId, biomarkerId, biomarker }] }`.

### Planned

- `GET /api/biomarkers/:slug/history` — same data as the `query()` above but
  usable from an external client.
- `DELETE /api/tests/:id` — remove a mis-ingested test.
- `PATCH /api/measurements/:id` — correct a single value without re-ingesting.

## 7. UI surfaces

- `/` — **Dashboard**: grid of cards, one per biomarker, showing the latest
  numeric value, unit, reference range, and a colour-coded flag. Click a card
  → biomarker detail.
- `/biomarkers/:slug` — **Biomarker detail**: SVG sparkline (reference band
  shaded, data points as dots), plus full tabular history.
- `/tests` — **Tests index**: every ingested lab panel, ordered by date.
- `/upload` — instructions for the chat-driven ingestion flow.

SVG graphs are hand-rolled (no charting dep) for v1 simplicity. Upgrade path:
uPlot or Observable Plot if we need zoom / tooltips / multi-series overlays.

## 8. Tech stack

| Layer           | Choice                    | Why                                          |
| --------------- | ------------------------- | -------------------------------------------- |
| Frontend + API  | SolidStart 1.x + Vinxi    | Fine-grained reactivity; single app/codebase |
| DB              | SQLite via better-sqlite3 | Local-first, zero-config, sync perf          |
| ORM             | Drizzle                   | Type-safe, SQL-first migrations              |
| Validation      | Zod                       | Runtime schema at the ingest boundary        |
| Runtime         | Node 20+ (tested on 24)   | Matches SolidStart support                   |
| Package manager | pnpm                      | Fast, workspace-ready                        |

## 9. Privacy & local-first guarantees

- All lab data lives in `./data/health.db` — gitignored.
- Raw PDFs, when saved, go in `./data/pdfs/` — also gitignored.
- `.gitignore` explicitly excludes `*.db`, `*.sqlite`, `data/`, and `.env`.
- No telemetry, no analytics, no third-party network calls from the running
  app.

## 10. Roadmap

### v0.1 — Done

- [x] SolidStart scaffold (routes, SSR, entry points)
- [x] SQLite + Drizzle schema (3 tables, EAV model)
- [x] Biomarker catalog seeded (89 markers, English canonical + German aliases)
- [x] Ingest API (`POST /api/tests/ingest`) + Zod validation
- [x] Ingest CLI script (`scripts/ingest-file.ts <path>`)
- [x] Dashboard (latest-per-biomarker grid)
- [x] Per-biomarker history + SVG sparkline with reference band
- [x] Tests index
- [x] Real-data smoke test (May 2025 panel, 83 biomarkers ingested)

### v0.2 — Ingestion polish

- [ ] Install `poppler-utils` so Claude can read PDFs directly from `~/Downloads`
      (`brew install poppler`) and self-drive the full loop
- [ ] Ingest the other two existing PDFs (March 2025, Feb 2026) once poppler
      is available
- [ ] Ingestion preview page: show parsed JSON before commit, let user edit
      values (typos / misreads)
- [ ] Duplicate-test detection (same `sampled_at` + lab → warn)

### v0.3 — Visualisation

- [ ] Multi-biomarker overlay graphs (e.g. all lipids on one chart)
- [ ] Category pages (`/categories/kidney` → all kidney markers side by side)
- [ ] Y-axis scaling modes: absolute / % of reference midpoint / z-score
- [ ] Annotations: mark life events (travel, illness, diet change) on the
      timeline

### v0.4 — Medical context

- [ ] Per-biomarker description cards (what it measures, what drives it up/down)
- [ ] Trend detection: flag biomarkers trending toward out-of-range even while
      still normal
- [ ] Correlated-movement detection (e.g. ALT + AST moving together)

### v1.0 — Optional enhancements

- [ ] Encrypted DB at rest (SQLCipher)
- [ ] Export bundle (JSON + PDFs) for sharing with a specialist
- [ ] Import from Apple Health / Garmin (HRV, resting HR) as a second data
      source next to lab values

## 11. Open questions

1. **Should categorical values (`negativ` / `positiv`) be plotted?** For things
   like ANA or c-ANCA, a step chart with colour blocks might be more useful
   than hiding them.
2. **Unit conversion policy.** Hämoglobin is reported in both `g/dl` and
   `mmol/l`. Currently we store both as separate measurements. Should we pick
   a canonical unit per biomarker and normalise on ingest?
3. **Reference-range evolution.** A lab may update its reference ranges
   between panels. Do we store the ref range per measurement (current
   design — we do) or per biomarker + dated? Current design is more robust
   but means you can't easily say "what's the current normal range for X".

## 12. Source-data notes (as of 2026-04-20)

Three existing lab PDFs are available in `~/Downloads`:

- `Blood test results - March 2025.pdf`
- `Laborbefund - 54357a4fa8c44bb6b8008fbca43fc386.pdf`
- `laborbefund 12-02-2026.pdf`

Only the May 2025 panel has been ingested so far (from inline images shared in
the chat that scaffolded this project). The other two need `poppler-utils`
installed before Claude can read them directly from disk.
