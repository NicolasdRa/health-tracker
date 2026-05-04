import { createAsync, type RouteDefinition } from "@solidjs/router";
import { For, Show, Suspense } from "solid-js";
import { listTests } from "~/lib/queries";

export const route = {
  preload: () => listTests(),
} satisfies RouteDefinition;

const fmtDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export default function TestsIndex() {
  const tests = createAsync(() => listTests());

  return (
    <>
      <header class="page-head">
        <h1 class="page-title">Lab panels</h1>
        <p class="page-lede">
          Every panel ingested, newest first. Each one contributes a vertical slice to every
          biomarker's timeline on the dashboard.
        </p>
      </header>

      <Suspense fallback={<p class="muted">Loading…</p>}>
        <Show
          when={tests() && tests()!.length > 0}
          fallback={
            <div class="empty">
              <h3>No panels ingested yet.</h3>
              <p>Upload a lab PDF through the Claude chat to begin.</p>
            </div>
          }
        >
          <ol class="test-list">
            <For each={tests()}>
              {(t) => (
                <li>
                  <a href={`/tests/${t.id}`} class="test-item">
                    <div class="test-date">{fmtDate(t.sampledAt)}</div>
                    <div>
                      <div class="test-lab">{t.labName ?? "Unknown laboratory"}</div>
                      <Show when={t.orderingPhysician}>
                        <div class="test-physician">ordered by {t.orderingPhysician}</div>
                      </Show>
                    </div>
                    <Show when={t.sourceFile} fallback={<div />}>
                      <div class="test-source">{t.sourceFile}</div>
                    </Show>
                  </a>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </Suspense>
    </>
  );
}
