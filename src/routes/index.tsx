import { createAsync, type RouteDefinition } from "@solidjs/router";
import { For, Show, Suspense, createMemo, createSignal, onMount } from "solid-js";
import { isServer } from "solid-js/web";
import { getBiomarkerRows, getTestDates } from "~/lib/queries";
import { Sparkline, DateAxis } from "~/components/Sparkline";
import { familyFor, familyVar } from "~/lib/categories";

const COLLAPSED_KEY = "ht:dash:collapsed";

export const route = {
  preload: () => {
    getBiomarkerRows();
    getTestDates();
  },
} satisfies RouteDefinition;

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

const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
const fmtDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const pad = (n: number, w: number) => String(n).padStart(w, "0");

export default function Dashboard() {
  const rows = createAsync(() => getBiomarkerRows());
  const testDates = createAsync(() => getTestDates());

  return (
    <>
      <header class="page-head">
        <h1 class="page-title">Dashboard</h1>
      </header>

      <Suspense fallback={<p class="muted">Loading…</p>}>
        <Show when={rows() && testDates()}>
          <Show
            when={rows()!.length > 0 && testDates()!.length > 0}
            fallback={
              <div class="empty">
                <h3>No data yet.</h3>
                <p>Drop a lab PDF into the Claude session and ask it to ingest.</p>
              </div>
            }
          >
            <DashboardContent rows={rows()!} testDates={testDates()!} />
          </Show>
        </Show>
      </Suspense>
    </>
  );
}

function DashboardContent(props: { rows: Row[]; testDates: (Date | string | number)[] }) {
  const sorted = createMemo(() =>
    [...props.rows].sort((a, b) =>
      a.category === b.category ? cmp(a.name, b.name) : cmp(a.category, b.category),
    ),
  );

  const outOfRange = createMemo(
    () => props.rows.filter((r) => r.latest.flag && r.latest.flag !== "normal").length,
  );

  const latestPanel = createMemo(
    () => [...props.testDates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0],
  );

  const grouped = createMemo(() => {
    const m = new Map<string, Row[]>();
    for (const r of sorted()) {
      if (!m.has(r.category)) m.set(r.category, []);
      m.get(r.category)!.push(r);
    }
    return m;
  });
  const categories = createMemo(() => [...grouped().keys()]);

  // Collapsed state per category, persisted in localStorage. Defaults to expanded.
  // Hydrated in onMount so SSR output stays consistent with the server render.
  const [collapsed, setCollapsed] = createSignal<Set<string>>(new Set());
  onMount(() => {
    if (isServer) return;
    try {
      const raw = localStorage.getItem(COLLAPSED_KEY);
      if (raw) setCollapsed(new Set(JSON.parse(raw) as string[]));
    } catch {
      /* corrupt localStorage — fall through with empty set */
    }
  });
  const toggle = (cat: string) => {
    const next = new Set(collapsed());
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setCollapsed(next);
    if (!isServer) {
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]));
      } catch {
        /* quota exceeded or storage disabled — feature degrades silently */
      }
    }
  };
  const isCollapsed = (cat: string) => collapsed().has(cat);

  const outOfRangeInCategory = (cat: string) =>
    grouped()
      .get(cat)!
      .filter((r) => r.latest.flag && r.latest.flag !== "normal").length;

  const allCollapsed = () => collapsed().size === categories().length;
  const toggleAll = () => {
    if (allCollapsed()) {
      setCollapsed(new Set<string>());
      if (!isServer) localStorage.removeItem(COLLAPSED_KEY);
    } else {
      const next = new Set(categories());
      setCollapsed(next);
      if (!isServer) {
        try {
          localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...next]));
        } catch {
          /* ignore */
        }
      }
    }
  };

  return (
    <>
      <div class="readout">
        <Readout label="Markers" value={pad(props.rows.length, 3)} />
        <Readout label="Panels" value={pad(props.testDates.length, 3)} />
        <Readout
          label="Out of range"
          value={`${pad(outOfRange(), 2)} / ${pad(props.rows.length, 3)}`}
        />
        <Readout label="Last panel" value={fmtDate(latestPanel())} />
      </div>

      <div class="date-axis-header">
        <div class="date-axis-header-lead">
          <button
            type="button"
            class="toggle-all"
            onClick={toggleAll}
            title={allCollapsed() ? "Expand all categories" : "Collapse all categories"}
            aria-label={allCollapsed() ? "Expand all categories" : "Collapse all categories"}
          >
            {allCollapsed() ? "expand all" : "collapse all"}
          </button>
        </div>
        <div class="biomarker-graph">
          <DateAxis dates={props.testDates} />
        </div>
        <div class="axis-label">latest</div>
      </div>

      <For each={categories()}>
        {(cat) => {
          const rowsId = `cat-rows-${cat}`;
          const countOut = () => outOfRangeInCategory(cat);
          const famColor = familyVar(familyFor(cat));
          return (
            <section
              class={`category-block ${isCollapsed(cat) ? "is-collapsed" : ""}`}
              style={{ "--fam-color": famColor }}
            >
              <div class="category-head">
                <button
                  type="button"
                  class="category-toggle"
                  aria-expanded={isCollapsed(cat) ? "false" : "true"}
                  aria-controls={rowsId}
                  aria-label={`${isCollapsed(cat) ? "Expand" : "Collapse"} ${cat} section`}
                  onClick={() => toggle(cat)}
                >
                  <span class="category-toggle-chevron" aria-hidden="true">
                    ▾
                  </span>
                </button>
                <a class="category-name category-name-link" href={`/categories/${cat}`}>
                  <span class="category-dot" aria-hidden="true" />
                  {cat}
                  <span class="category-name-arrow" aria-hidden="true">
                    ›
                  </span>
                </a>
                <div class="category-rule" />
                <Show when={isCollapsed(cat) && countOut() > 0}>
                  <span class="category-outrange" title={`${countOut()} out of range`}>
                    {pad(countOut(), 2)} out
                  </span>
                </Show>
                <div class="category-count">{pad(grouped().get(cat)!.length, 2)}</div>
              </div>
              <div id={rowsId} class="biomarker-rows" hidden={isCollapsed(cat) || undefined}>
                <For each={grouped().get(cat)}>
                  {(row) => <BiomarkerRow row={row} timeline={props.testDates} />}
                </For>
              </div>
            </section>
          );
        }}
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
