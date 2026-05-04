import { query } from "@solidjs/router";
import { asc, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "~/db";
import { biomarkers, labTests, measurements } from "~/db/schema";

export const listTests = query(async () => {
  "use server";
  return db.select().from(labTests).orderBy(desc(labTests.sampledAt));
}, "listTests");

export const getTestDates = query(async () => {
  "use server";
  const rows = await db
    .select({ sampledAt: labTests.sampledAt })
    .from(labTests)
    .orderBy(asc(labTests.sampledAt));
  return rows.map((r) => r.sampledAt);
}, "getTestDates");

export const listBiomarkers = query(async () => {
  "use server";
  return db.select().from(biomarkers).orderBy(asc(biomarkers.category), asc(biomarkers.name));
}, "listBiomarkers");

export const getBiomarkerHistory = query(async (slug: string) => {
  "use server";
  const rows = await db
    .select({
      measurementId: measurements.id,
      testId: labTests.id,
      sampledAt: labTests.sampledAt,
      valueNumeric: measurements.valueNumeric,
      valueText: measurements.valueText,
      unit: measurements.unit,
      refLow: measurements.refLow,
      refHigh: measurements.refHigh,
      flag: measurements.flag,
      biomarker: biomarkers.name,
      biomarkerSlug: biomarkers.slug,
      defaultUnit: biomarkers.defaultUnit,
      category: biomarkers.category,
      description: biomarkers.description,
    })
    .from(measurements)
    .innerJoin(labTests, eq(measurements.testId, labTests.id))
    .innerJoin(biomarkers, eq(measurements.biomarkerId, biomarkers.id))
    .where(eq(biomarkers.slug, slug))
    .orderBy(asc(labTests.sampledAt));
  return rows;
}, "getBiomarkerHistory");

export const getBiomarkerRows = query(async () => {
  "use server";
  const rows = await db
    .select({
      measurementId: measurements.id,
      biomarkerId: biomarkers.id,
      biomarkerSlug: biomarkers.slug,
      biomarkerName: biomarkers.name,
      category: biomarkers.category,
      defaultUnit: biomarkers.defaultUnit,
      description: biomarkers.description,
      sampledAt: labTests.sampledAt,
      valueNumeric: measurements.valueNumeric,
      valueText: measurements.valueText,
      unit: measurements.unit,
      refLow: measurements.refLow,
      refHigh: measurements.refHigh,
      flag: measurements.flag,
    })
    .from(measurements)
    .innerJoin(biomarkers, eq(measurements.biomarkerId, biomarkers.id))
    .innerJoin(labTests, eq(measurements.testId, labTests.id))
    .where(isNotNull(measurements.valueNumeric))
    .orderBy(asc(biomarkers.category), asc(biomarkers.name), asc(labTests.sampledAt));

  type Row = (typeof rows)[number];
  const grouped = new Map<
    string,
    {
      slug: string;
      name: string;
      category: string;
      description: string | null;
      unit: string | null;
      refLow: number | null;
      refHigh: number | null;
      latest: Row;
      points: {
        sampledAt: Date;
        valueNumeric: number | null;
        refLow: number | null;
        refHigh: number | null;
      }[];
    }
  >();

  for (const r of rows) {
    const key = r.biomarkerSlug;
    const existing = grouped.get(key);
    const point = {
      sampledAt: r.sampledAt,
      valueNumeric: r.valueNumeric,
      refLow: r.refLow,
      refHigh: r.refHigh,
    };
    if (!existing) {
      grouped.set(key, {
        slug: r.biomarkerSlug,
        name: r.biomarkerName,
        category: r.category,
        description: r.description,
        unit: r.unit ?? r.defaultUnit ?? null,
        refLow: r.refLow,
        refHigh: r.refHigh,
        latest: r,
        points: [point],
      });
    } else {
      existing.points.push(point);
      if (r.sampledAt >= existing.latest.sampledAt) {
        existing.latest = r;
        existing.unit = r.unit ?? existing.unit;
        if (r.refLow != null) existing.refLow = r.refLow;
        if (r.refHigh != null) existing.refHigh = r.refHigh;
      }
    }
  }

  return [...grouped.values()];
}, "getBiomarkerRows");

export const getCategoryRows = query(async (category: string) => {
  "use server";
  const rows = await db
    .select({
      measurementId: measurements.id,
      biomarkerId: biomarkers.id,
      biomarkerSlug: biomarkers.slug,
      biomarkerName: biomarkers.name,
      category: biomarkers.category,
      defaultUnit: biomarkers.defaultUnit,
      description: biomarkers.description,
      sampledAt: labTests.sampledAt,
      valueNumeric: measurements.valueNumeric,
      valueText: measurements.valueText,
      unit: measurements.unit,
      refLow: measurements.refLow,
      refHigh: measurements.refHigh,
      flag: measurements.flag,
    })
    .from(measurements)
    .innerJoin(biomarkers, eq(measurements.biomarkerId, biomarkers.id))
    .innerJoin(labTests, eq(measurements.testId, labTests.id))
    .where(eq(biomarkers.category, category))
    .orderBy(asc(biomarkers.name), asc(labTests.sampledAt));

  type Row = (typeof rows)[number];
  const grouped = new Map<
    string,
    {
      slug: string;
      name: string;
      category: string;
      description: string | null;
      unit: string | null;
      refLow: number | null;
      refHigh: number | null;
      latest: Row;
      points: {
        sampledAt: Date;
        valueNumeric: number | null;
        refLow: number | null;
        refHigh: number | null;
      }[];
    }
  >();

  for (const r of rows) {
    const key = r.biomarkerSlug;
    const existing = grouped.get(key);
    const point = {
      sampledAt: r.sampledAt,
      valueNumeric: r.valueNumeric,
      refLow: r.refLow,
      refHigh: r.refHigh,
    };
    if (!existing) {
      grouped.set(key, {
        slug: r.biomarkerSlug,
        name: r.biomarkerName,
        category: r.category,
        description: r.description,
        unit: r.unit ?? r.defaultUnit ?? null,
        refLow: r.refLow,
        refHigh: r.refHigh,
        latest: r,
        points: [point],
      });
    } else {
      existing.points.push(point);
      if (r.sampledAt >= existing.latest.sampledAt) {
        existing.latest = r;
        existing.unit = r.unit ?? existing.unit;
        if (r.refLow != null) existing.refLow = r.refLow;
        if (r.refHigh != null) existing.refHigh = r.refHigh;
      }
    }
  }

  return [...grouped.values()];
}, "getCategoryRows");

export const getTestDetail = query(async (id: number) => {
  "use server";
  const [test] = await db.select().from(labTests).where(eq(labTests.id, id));
  if (!test) return null;

  const rows = await db
    .select({
      measurementId: measurements.id,
      biomarkerSlug: biomarkers.slug,
      biomarkerName: biomarkers.name,
      category: biomarkers.category,
      defaultUnit: biomarkers.defaultUnit,
      valueNumeric: measurements.valueNumeric,
      valueText: measurements.valueText,
      unit: measurements.unit,
      refLow: measurements.refLow,
      refHigh: measurements.refHigh,
      refText: measurements.refText,
      flag: measurements.flag,
      specimen: measurements.specimen,
    })
    .from(measurements)
    .innerJoin(biomarkers, eq(measurements.biomarkerId, biomarkers.id))
    .where(eq(measurements.testId, id))
    .orderBy(asc(biomarkers.category), asc(biomarkers.name));

  return { test, measurements: rows };
}, "getTestDetail");

export const getDashboardSummary = query(async () => {
  "use server";
  const latest = await db
    .select({
      biomarkerSlug: biomarkers.slug,
      biomarkerName: biomarkers.name,
      category: biomarkers.category,
      valueNumeric: measurements.valueNumeric,
      valueText: measurements.valueText,
      unit: measurements.unit,
      refLow: measurements.refLow,
      refHigh: measurements.refHigh,
      flag: measurements.flag,
      sampledAt: labTests.sampledAt,
    })
    .from(measurements)
    .innerJoin(biomarkers, eq(measurements.biomarkerId, biomarkers.id))
    .innerJoin(labTests, eq(measurements.testId, labTests.id))
    .where(isNotNull(measurements.valueNumeric))
    .orderBy(desc(labTests.sampledAt));

  const seen = new Set<string>();
  const unique: typeof latest = [];
  for (const row of latest) {
    if (seen.has(row.biomarkerSlug)) continue;
    seen.add(row.biomarkerSlug);
    unique.push(row);
  }
  return unique;
}, "getDashboardSummary");
