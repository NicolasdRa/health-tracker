import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TestIngestInput } from "../src/lib/ingest-schema";
import { ingestTest } from "../src/lib/ingest";

const [, , filePath] = process.argv;
if (!filePath) {
  console.error("Usage: tsx scripts/ingest-file.ts <path-to-test.json>");
  process.exit(1);
}

const raw = JSON.parse(readFileSync(resolve(filePath), "utf-8"));
const parsed = TestIngestInput.safeParse(raw);
if (!parsed.success) {
  console.error("Validation failed:", parsed.error.issues);
  process.exit(1);
}

const result = ingestTest(parsed.data);
console.log(`Ingested test #${result.testId} with ${result.measurements.length} measurements.`);
