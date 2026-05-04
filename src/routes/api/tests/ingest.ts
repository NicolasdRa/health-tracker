import type { APIEvent } from "@solidjs/start/server";
import { TestIngestInput } from "~/lib/ingest-schema";
import { ingestTest } from "~/lib/ingest";

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const parsed = TestIngestInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "ValidationError", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const result = ingestTest(parsed.data);
  return Response.json(result, { status: 201 });
}
