import { sqliteTable, text, integer, real, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";

export const biomarkers = sqliteTable(
  "biomarkers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    defaultUnit: text("default_unit"),
    aliases: text("aliases", { mode: "json" })
      .$type<string[]>()
      .default(sql`'[]'`),
    description: text("description"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => ({
    slugIdx: uniqueIndex("biomarkers_slug_idx").on(t.slug),
    categoryIdx: index("biomarkers_category_idx").on(t.category),
  }),
);

export const labTests = sqliteTable(
  "lab_tests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    sampledAt: integer("sampled_at", { mode: "timestamp_ms" }).notNull(),
    issuedAt: integer("issued_at", { mode: "timestamp_ms" }),
    labName: text("lab_name"),
    orderingPhysician: text("ordering_physician"),
    sourceFile: text("source_file"),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => ({
    sampledAtIdx: index("lab_tests_sampled_at_idx").on(t.sampledAt),
  }),
);

export const measurements = sqliteTable(
  "measurements",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    testId: integer("test_id")
      .notNull()
      .references(() => labTests.id, { onDelete: "cascade" }),
    biomarkerId: integer("biomarker_id")
      .notNull()
      .references(() => biomarkers.id),
    valueNumeric: real("value_numeric"),
    valueText: text("value_text"),
    unit: text("unit"),
    refLow: real("ref_low"),
    refHigh: real("ref_high"),
    refText: text("ref_text"),
    flag: text("flag", { enum: ["low", "normal", "high", "abnormal"] }),
    specimen: text("specimen"),
    rawLine: text("raw_line"),
  },
  (t) => ({
    testIdx: index("measurements_test_idx").on(t.testId),
    biomarkerIdx: index("measurements_biomarker_idx").on(t.biomarkerId),
    testBiomarkerIdx: uniqueIndex("measurements_test_biomarker_idx").on(t.testId, t.biomarkerId),
  }),
);

export const biomarkersRelations = relations(biomarkers, ({ many }) => ({
  measurements: many(measurements),
}));

export const labTestsRelations = relations(labTests, ({ many }) => ({
  measurements: many(measurements),
}));

export const measurementsRelations = relations(measurements, ({ one }) => ({
  test: one(labTests, { fields: [measurements.testId], references: [labTests.id] }),
  biomarker: one(biomarkers, { fields: [measurements.biomarkerId], references: [biomarkers.id] }),
}));

export type Biomarker = typeof biomarkers.$inferSelect;
export type NewBiomarker = typeof biomarkers.$inferInsert;
export type LabTest = typeof labTests.$inferSelect;
export type NewLabTest = typeof labTests.$inferInsert;
export type Measurement = typeof measurements.$inferSelect;
export type NewMeasurement = typeof measurements.$inferInsert;
