import { eq, sql } from "drizzle-orm";
import { db } from "~/db";
import { biomarkers, labTests, measurements } from "~/db/schema";
import type { TestIngestPayload, MeasurementPayload } from "./ingest-schema";
import { normalizeMeasurement } from "./unit-normalize";

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function resolveBiomarker(tx: Tx, input: string): { id: number; slug: string } {
  const inputSlug = slugify(input);

  const bySlug = tx.select().from(biomarkers).where(eq(biomarkers.slug, inputSlug)).limit(1).all();
  if (bySlug.length) return { id: bySlug[0].id, slug: bySlug[0].slug };

  const byName = tx.select().from(biomarkers).where(eq(biomarkers.name, input)).limit(1).all();
  if (byName.length) return { id: byName[0].id, slug: byName[0].slug };

  const byAliasExact = tx
    .select()
    .from(biomarkers)
    .where(sql`EXISTS (SELECT 1 FROM json_each(${biomarkers.aliases}) WHERE value = ${input})`)
    .limit(1)
    .all();
  if (byAliasExact.length) return { id: byAliasExact[0].id, slug: byAliasExact[0].slug };

  const all = tx.select().from(biomarkers).all();
  for (const b of all) {
    if (slugify(b.name) === inputSlug) return { id: b.id, slug: b.slug };
    for (const alias of b.aliases ?? []) {
      if (slugify(alias) === inputSlug) return { id: b.id, slug: b.slug };
    }
  }

  const created = tx
    .insert(biomarkers)
    .values({
      slug: inputSlug,
      name: input,
      category: "uncategorized",
      aliases: [input],
    })
    .returning()
    .get();
  return { id: created.id, slug: created.slug };
}

function deriveFlag(m: MeasurementPayload): "low" | "normal" | "high" | "abnormal" | null {
  if (m.valueNumeric == null) return null;
  if (m.refLow != null && m.valueNumeric < m.refLow) return "low";
  if (m.refHigh != null && m.valueNumeric > m.refHigh) return "high";
  if (m.refLow != null || m.refHigh != null) return "normal";
  return null;
}

export function ingestTest(payload: TestIngestPayload) {
  return db.transaction((tx) => {
    const sampledAt = new Date(payload.sampledAt);
    const issuedAt = payload.issuedAt ? new Date(payload.issuedAt) : null;

    const test = tx
      .insert(labTests)
      .values({
        sampledAt,
        issuedAt,
        labName: payload.labName ?? null,
        orderingPhysician: payload.orderingPhysician ?? null,
        sourceFile: payload.sourceFile ?? null,
        notes: payload.notes ?? null,
      })
      .returning()
      .get();

    const rows: { measurementId: number; biomarkerId: number; biomarker: string }[] = [];
    for (const m of payload.measurements) {
      const bm = resolveBiomarker(tx, m.biomarker);
      const n = normalizeMeasurement(bm.slug, m);
      const normalized: MeasurementPayload = {
        ...m,
        valueNumeric: n.valueNumeric,
        unit: n.unit,
        refLow: n.refLow,
        refHigh: n.refHigh,
      };
      const row = tx
        .insert(measurements)
        .values({
          testId: test.id,
          biomarkerId: bm.id,
          valueNumeric: normalized.valueNumeric ?? null,
          valueText: normalized.valueText ?? null,
          unit: normalized.unit ?? null,
          refLow: normalized.refLow ?? null,
          refHigh: normalized.refHigh ?? null,
          refText: normalized.refText ?? null,
          flag: normalized.flag ?? deriveFlag(normalized),
          specimen: normalized.specimen ?? null,
          rawLine: normalized.rawLine ?? null,
        })
        .returning()
        .get();
      rows.push({ measurementId: row.id, biomarkerId: bm.id, biomarker: m.biomarker });
    }

    return { testId: test.id, measurements: rows };
  });
}
