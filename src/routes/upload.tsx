export default function UploadPage() {
  return (
    <>
      <header class="page-head">
        <h1 class="page-title">Ingest a lab panel</h1>
      </header>
      <div class="prose">
        <p>
          The primary flow uses Claude as the PDF parser. You never hand-copy values — the chat
          reads the PDF and posts the structured result.
        </p>
        <ol>
          <li>Open the Claude session for this project.</li>
          <li>Attach the lab PDF — blood, urine, or any biomarker panel.</li>
          <li>
            Ask: <code>ingest this lab PDF into health-tracker</code>.
          </li>
          <li>
            Claude extracts biomarker rows, validates against <code>src/lib/ingest-schema.ts</code>,
            and POSTs to <code>/api/tests/ingest</code>. The dashboard picks up the new panel on
            next navigation.
          </li>
        </ol>
        <aside>
          Already have a structured JSON payload? Run{" "}
          <code>npx tsx scripts/ingest-file.ts data/my-test.json</code> directly. Useful for
          re-ingesting during schema changes.
        </aside>
      </div>
    </>
  );
}
