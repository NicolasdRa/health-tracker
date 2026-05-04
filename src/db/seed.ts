import { db } from "./index";
import { biomarkers } from "./schema";
import { BIOMARKER_SEED } from "./seed-biomarkers";
import { BIOMARKER_DESCRIPTIONS } from "./biomarker-descriptions";
import { sql } from "drizzle-orm";

async function main() {
  console.log(`Seeding ${BIOMARKER_SEED.length} biomarkers…`);
  const missing: string[] = [];
  for (const b of BIOMARKER_SEED) {
    const description = BIOMARKER_DESCRIPTIONS[b.slug] ?? null;
    if (!description) missing.push(b.slug);
    await db
      .insert(biomarkers)
      .values({ ...b, description })
      .onConflictDoUpdate({
        target: biomarkers.slug,
        set: {
          name: b.name,
          category: b.category,
          defaultUnit: b.defaultUnit,
          aliases: b.aliases,
          description,
        },
      });
  }
  if (missing.length) console.warn(`No description for: ${missing.join(", ")}`);
  const count = await db.select({ c: sql<number>`count(*)` }).from(biomarkers);
  console.log(`Biomarkers in DB: ${count[0].c}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
