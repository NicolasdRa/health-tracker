import { createAsync, useParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, Suspense, createMemo } from "solid-js";
import { getCategoryRows, getTestDates } from "~/lib/queries";
import { Sparkline, DateAxis } from "~/components/Sparkline";
import { CATEGORY_META, familyFor, familyVar } from "~/lib/categories";

export const route = {
  preload: ({ params }) => {
    getCategoryRows(params.slug!);
    getTestDates();
  },
} satisfies RouteDefinition;

const fmtDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const pad = (n: number, w: number) => String(n).padStart(w, "0");

type Row = {
  slug: string;
  name: string;
  category: string;
  description: string | null;
  unit: string | null;
  refLow: number | null;
  refHigh: number | null;
  latest: { valueNumeric: number | null; sampledAt: Date; flag: string | null };
  points: {
    sampledAt: Date;
    valueNumeric: number | null;
    refLow: number | null;
    refHigh: number | null;
  }[];
};

export default function CategoryDetail() {
  const params = useParams<{ slug: string }>();
  const rows = createAsync(() => getCategoryRows(params.slug));
  const testDates = createAsync(() => getTestDates());

  return (
    <>
      <a href="/" class="back-link">
        ← back to dashboard
      </a>
      <Suspense fallback={<p class="muted">Loading…</p>}>
        <Show when={rows() && rows()!.length > 0} fallback={<CategoryEmpty slug={params.slug} />}>
          <CategoryContent slug={params.slug} rows={rows()!} testDates={testDates() ?? []} />
        </Show>
      </Suspense>
    </>
  );
}

function CategoryEmpty(props: { slug: string }) {
  const label = () => CATEGORY_META[props.slug]?.title ?? props.slug;
  return (
    <div class="empty">
      <h3>No measurements in {label()}.</h3>
      <p>Once a panel containing biomarkers in this category is ingested, they'll appear here.</p>
    </div>
  );
}

function CategoryContent(props: {
  slug: string;
  rows: Row[];
  testDates: (Date | string | number)[];
}) {
  const meta = () => CATEGORY_META[props.slug];
  const title = () => meta()?.title ?? props.slug;
  const blurb = () => meta()?.blurb ?? null;
  const famColor = () => familyVar(familyFor(props.slug));

  const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
  const sorted = createMemo(() => [...props.rows].sort((a, b) => cmp(a.name, b.name)));
  const outOfRange = createMemo(
    () => props.rows.filter((r) => r.latest.flag && r.latest.flag !== "normal").length,
  );
  const latestPanel = createMemo(() =>
    props.testDates.length
      ? [...props.testDates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]
      : null,
  );

  return (
    <>
      <header class="category-head-detail" style={{ "--fam-color": famColor() }}>
        <div class="category-eyebrow">
          <span class="category-dot" aria-hidden="true" />
          {props.slug}
        </div>
        <h1 class="category-title">{title()}</h1>
        <Show when={blurb()}>
          <p class="category-blurb">{blurb()}</p>
        </Show>
      </header>

      <div class="readout">
        <Readout label="Markers" value={pad(sorted().length, 3)} />
        <Readout
          label="Out of range"
          value={`${pad(outOfRange(), 2)} / ${pad(sorted().length, 3)}`}
        />
        <Show when={latestPanel()}>
          <Readout label="Last panel" value={fmtDate(latestPanel()!)} />
        </Show>
      </div>

      <Show when={props.testDates.length > 0}>
        <div class="date-axis-header">
          <div />
          <div class="biomarker-graph">
            <DateAxis dates={props.testDates} />
          </div>
          <div class="axis-label">latest</div>
        </div>
      </Show>

      <div class="biomarker-rows">
        <For each={sorted()}>{(row) => <BiomarkerRow row={row} timeline={props.testDates} />}</For>
      </div>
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

function BiomarkerRow(props: { timeline: (Date | number | string)[]; row: Row }) {
  const valueClass = () => {
    const f = props.row.latest.flag;
    if (f === "high" || f === "abnormal") return "biomarker-value is-high";
    if (f === "low") return "biomarker-value is-low";
    return "biomarker-value";
  };
  const hasDesc = () => !!props.row.description;

  return (
    <a href={`/biomarkers/${props.row.slug}`} class="biomarker-row">
      <div class="biomarker-meta">
        <div class="biomarker-name">
          <span
            class="biomarker-label"
            data-has-desc={hasDesc() ? "true" : "false"}
            tabindex={hasDesc() ? 0 : -1}
            aria-describedby={hasDesc() ? `tip-${props.row.slug}` : undefined}
          >
            {props.row.name}
            <Show when={props.row.description}>
              <span role="tooltip" id={`tip-${props.row.slug}`} class="biomarker-tooltip">
                {props.row.description}
              </span>
            </Show>
          </span>
        </div>
        <div class="biomarker-ref">
          <Show
            when={props.row.refLow != null || props.row.refHigh != null}
            fallback="no reference"
          >
            {props.row.refLow ?? "—"} – {props.row.refHigh ?? "—"}
            {props.row.unit ? ` ${props.row.unit}` : ""}
          </Show>
        </div>
      </div>
      <div class="biomarker-graph">
        <Sparkline
          data={props.row.points}
          timeline={props.timeline}
          height={56}
          unit={props.row.unit}
        />
      </div>
      <div class="biomarker-latest">
        <div class={valueClass()}>
          <Show when={props.row.latest.valueNumeric != null} fallback="—">
            {props.row.latest.valueNumeric}
          </Show>
        </div>
        <div class="biomarker-unit">{props.row.unit ?? ""}</div>
      </div>
    </a>
  );
}
