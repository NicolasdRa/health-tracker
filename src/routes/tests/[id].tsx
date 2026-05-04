import { createAsync, useParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, Suspense, createMemo } from "solid-js";
import { getTestDetail } from "~/lib/queries";

export const route = {
  preload: ({ params }) => {
    const id = Number(params.id);
    if (Number.isFinite(id)) getTestDetail(id);
  },
} satisfies RouteDefinition;

const fmtDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

type Measurement = {
  measurementId: number;
  biomarkerSlug: string;
  biomarkerName: string;
  category: string;
  defaultUnit: string | null;
  valueNumeric: number | null;
  valueText: string | null;
  unit: string | null;
  refLow: number | null;
  refHigh: number | null;
  refText: string | null;
  flag: "low" | "normal" | "high" | "abnormal" | null;
  specimen: string | null;
};

export default function TestDetail() {
  const params = useParams<{ id: string }>();
  const detail = createAsync(() => getTestDetail(Number(params.id)));

  return (
    <>
      <a href="/tests" class="back-link">
        ← back to panels
      </a>
      <Suspense fallback={<p class="muted">Loading…</p>}>
        <Show
          when={detail()}
          fallback={
            <div class="empty">
              <h3>Panel not found.</h3>
              <p>This test id doesn't exist in the database.</p>
            </div>
          }
        >
          <TestDetailContent detail={detail()!} />
        </Show>
      </Suspense>
    </>
  );
}

function TestDetailContent(props: {
  detail: NonNullable<Awaited<ReturnType<typeof getTestDetail>>>;
}) {
  const test = () => props.detail.test;
  const ms = (): Measurement[] => props.detail.measurements;

  const flagged = createMemo(() => ms().filter((m) => m.flag && m.flag !== "normal"));

  const grouped = createMemo(() => {
    const m = new Map<string, Measurement[]>();
    for (const item of ms()) {
      if (!m.has(item.category)) m.set(item.category, []);
      m.get(item.category)!.push(item);
    }
    return m;
  });
  const categories = createMemo(() => [...grouped().keys()]);
  const pad = (n: number, w: number) => String(n).padStart(w, "0");

  return (
    <>
      <div class="detail-head">
        <div>
          <h1 class="detail-title">{test().labName ?? "Unknown laboratory"}</h1>
          <div class="detail-meta">
            <Show when={test().orderingPhysician}>
              ordered by {test().orderingPhysician}
              {" · "}
            </Show>
            <Show when={test().sourceFile}>
              <span class="mono">{test().sourceFile}</span>
            </Show>
          </div>
        </div>
        <div class="detail-latest">
          <div class="detail-latest-value">{fmtDate(test().sampledAt)}</div>
          <div class="detail-latest-date">
            <Show when={test().issuedAt} fallback="sampled">
              issued {fmtDate(test().issuedAt!)}
            </Show>
          </div>
        </div>
      </div>

      <div class="readout">
        <Readout label="Measurements" value={pad(ms().length, 3)} />
        <Readout label="Flagged" value={pad(flagged().length, 2)} />
        <Readout label="Categories" value={pad(categories().length, 2)} />
      </div>

      <For each={categories()}>
        {(cat) => (
          <section class="category-block">
            <div class="category-head">
              <div class="category-name">{cat}</div>
              <div class="category-rule" />
              <div class="category-count">{pad(grouped().get(cat)!.length, 2)}</div>
            </div>
            <table class="history">
              <thead>
                <tr>
                  <th>Biomarker</th>
                  <th>Value</th>
                  <th>Unit</th>
                  <th>Reference</th>
                  <th>Specimen</th>
                </tr>
              </thead>
              <tbody>
                <For each={grouped().get(cat)}>
                  {(m) => {
                    const cls =
                      m.flag === "high" || m.flag === "abnormal"
                        ? "c-val is-high"
                        : m.flag === "low"
                          ? "c-val is-low"
                          : "c-val";
                    return (
                      <tr>
                        <td>
                          <a href={`/biomarkers/${m.biomarkerSlug}`} class="biomarker-link">
                            {m.biomarkerName}
                          </a>
                        </td>
                        <td class={cls}>{m.valueNumeric ?? m.valueText ?? "—"}</td>
                        <td class="c-unit">{m.unit ?? m.defaultUnit ?? ""}</td>
                        <td class="c-ref">
                          <Show
                            when={m.refLow != null || m.refHigh != null}
                            fallback={m.refText ?? "—"}
                          >
                            {m.refLow ?? "—"} – {m.refHigh ?? "—"}
                          </Show>
                        </td>
                        <td class="c-flag">{m.specimen ?? ""}</td>
                      </tr>
                    );
                  }}
                </For>
              </tbody>
            </table>
          </section>
        )}
      </For>
    </>
  );
}

function Readout(props: { label: string; value: string }) {
  return (
    <div class="readout-field">
      <div class="label">{props.label}</div>
      <div class="value">{props.value}</div>
    </div>
  );
}
