import { createAsync, useParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, Suspense, createMemo } from "solid-js";
import { getBiomarkerHistory, getTestDates } from "~/lib/queries";
import { Sparkline, DateAxis } from "~/components/Sparkline";
import { CATEGORY_META, familyFor, familyVar } from "~/lib/categories";

export const route = {
  preload: ({ params }) => {
    getBiomarkerHistory(params.slug!);
    getTestDates();
  },
} satisfies RouteDefinition;

const fmtDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

const fmtShortDate = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

const decimalsOf = (n: number | null) => {
  if (n == null) return 0;
  const s = n.toString();
  return s.includes(".") ? s.split(".")[1].length : 0;
};

/** Format a numeric biomarker value using the precision implied by the reference range bounds,
 *  but preserve extra precision when the raw value has it. Keeps the focal "5" from reading as
 *  a less-precise measurement than the "5.07" below it. */
const fmtValue = (v: number, refLow: number | null, refHigh: number | null) => {
  const refDecimals = Math.max(decimalsOf(refLow), decimalsOf(refHigh), 1);
  const actualDecimals = decimalsOf(v);
  return v.toFixed(Math.max(actualDecimals, refDecimals));
};

const fmtDelta = (d: number, refLow: number | null, refHigh: number | null) => {
  const refDecimals = Math.max(decimalsOf(refLow), decimalsOf(refHigh), 1);
  return Math.abs(d).toFixed(refDecimals);
};

/** Spell out common lab-unit abbreviations for users who don't recognize them.
 *  Falls back to the raw unit as its own title if unmapped. */
const UNIT_LABELS: Record<string, string> = {
  "Tpt/l": "Teraparticles per litre (10¹² / L)",
  "Gpt/l": "Gigaparticles per litre (10⁹ / L)",
  "g/dl": "Grams per deciliter",
  "g/l": "Grams per litre",
  "mg/dl": "Milligrams per deciliter",
  "mg/l": "Milligrams per litre",
  "mg/ml": "Milligrams per millilitre",
  "µg/l": "Micrograms per litre",
  "ng/ml": "Nanograms per millilitre",
  "pg/ml": "Picograms per millilitre",
  "mmol/l": "Millimoles per litre",
  "µmol/l": "Micromoles per litre",
  "nmol/l": "Nanomoles per litre",
  "U/l": "Units per litre",
  "IU/l": "International units per litre",
  "mU/l": "Milli-units per litre",
  pg: "Picograms",
  fl: "Femtolitres",
  "%": "Percent",
  "/µl": "Per microlitre",
  "/nl": "Per nanolitre",
};
const unitTitle = (u: string | null | undefined) => (u ? (UNIT_LABELS[u] ?? u) : undefined);

type HistoryRow = {
  biomarker: string;
  testId: number;
  sampledAt: Date;
  valueNumeric: number | null;
  valueText: string | null;
  unit: string | null;
  defaultUnit: string | null;
  refLow: number | null;
  refHigh: number | null;
  flag: string | null;
  description?: string | null;
  category?: string | null;
};

export default function BiomarkerDetail() {
  const params = useParams<{ slug: string }>();
  const history = createAsync(() => getBiomarkerHistory(params.slug));
  const testDates = createAsync(() => getTestDates());

  return (
    <>
      <a href="/" class="back-link">
        ← back to dashboard
      </a>
      <Suspense fallback={<DetailSkeleton />}>
        <Show
          when={history() && history()!.length > 0}
          fallback={
            <div class="empty">
              <h3>No history.</h3>
              <p>This biomarker hasn't been measured in any ingested panel.</p>
            </div>
          }
        >
          <DetailContent rows={history()!} dates={testDates() ?? []} />
        </Show>
      </Suspense>
    </>
  );
}

function DetailContent(props: { rows: HistoryRow[]; dates: (Date | string | number)[] }) {
  const sortedAsc = createMemo(() =>
    [...props.rows].sort(
      (a, b) => new Date(a.sampledAt).getTime() - new Date(b.sampledAt).getTime(),
    ),
  );
  const latest = () => sortedAsc()[sortedAsc().length - 1];
  const numericCount = createMemo(() => props.rows.filter((r) => r.valueNumeric != null).length);

  const numericAsc = createMemo(() => sortedAsc().filter((r) => r.valueNumeric != null));
  const prev = () => {
    const arr = numericAsc();
    return arr.length >= 2 ? arr[arr.length - 2] : null;
  };
  const delta = () => {
    const l = latest();
    const p = prev();
    return l.valueNumeric != null && p?.valueNumeric != null
      ? l.valueNumeric - p.valueNumeric
      : null;
  };

  const flagClass = (flag: string | null) => {
    if (flag === "high" || flag === "abnormal") return "is-high";
    if (flag === "low") return "is-low";
    return "";
  };

  const description = () => props.rows[0].description ?? null;
  const focalUnit = () => latest().unit ?? latest().defaultUnit ?? null;
  const categorySlug = () => props.rows[0].category ?? null;
  const famColor = () => {
    const cs = categorySlug();
    return cs ? familyVar(familyFor(cs)) : null;
  };
  const categoryTitle = () => {
    const cs = categorySlug();
    return cs ? (CATEGORY_META[cs]?.title ?? null) : null;
  };

  const rangesEqual = (a: HistoryRow, low: number | null, high: number | null) =>
    a.refLow === low && a.refHigh === high;

  const differingRanges = createMemo(() =>
    props.rows.some(
      (r) =>
        (r.refLow != null || r.refHigh != null) &&
        !rangesEqual(r, latest().refLow, latest().refHigh),
    ),
  );

  const rowsDesc = createMemo(() =>
    [...props.rows].sort(
      (a, b) => new Date(b.sampledAt).getTime() - new Date(a.sampledAt).getTime(),
    ),
  );

  return (
    <>
      <div class="detail-head" style={famColor() ? { "--fam-color": famColor()! } : undefined}>
        <div class="detail-head-main">
          <Show when={categorySlug()}>
            <a class="detail-category-crumb" href={`/categories/${categorySlug()}`}>
              <span class="category-dot" aria-hidden="true" />
              {categoryTitle() ?? categorySlug()}
            </a>
          </Show>
          <h1 class="detail-title">{props.rows[0].biomarker}</h1>
          <div class="detail-meta">
            <Show
              when={latest().refLow != null || latest().refHigh != null}
              fallback={<span>no reference range</span>}
            >
              reference{" "}
              <span class="mono">
                {latest().refLow ?? "—"} – {latest().refHigh ?? "—"}
              </span>
              {focalUnit() && (
                <>
                  {" "}
                  <span class="mono">{focalUnit()}</span>
                </>
              )}
            </Show>
            <Show when={numericCount() < props.rows.length}>
              {" · "}
              <span class="mono">
                {numericCount()} of {props.rows.length}
              </span>{" "}
              plotted
            </Show>
          </div>
          <Show when={description()}>
            <p class="detail-description">{description()}</p>
          </Show>
        </div>
        <div class="detail-latest">
          <div class="detail-latest-row">
            <span class={`detail-latest-value ${flagClass(latest().flag)}`}>
              {latest().valueNumeric != null
                ? fmtValue(latest().valueNumeric!, latest().refLow, latest().refHigh)
                : (latest().valueText ?? "—")}
            </span>
            <Show when={focalUnit()}>
              <span class="detail-latest-unit" title={unitTitle(focalUnit())}>
                {focalUnit()}
              </span>
            </Show>
          </div>
          <Show when={delta() != null && prev()}>
            <div
              class={`detail-latest-delta ${flagClass(latest().flag)} ${delta()! > 0 ? "dir-up" : delta()! < 0 ? "dir-down" : ""}`}
            >
              <span class="detail-latest-delta-arrow" aria-hidden="true">
                {delta()! > 0 ? "↑" : delta()! < 0 ? "↓" : "→"}
              </span>
              <span class="detail-latest-delta-num">
                {fmtDelta(delta()!, latest().refLow, latest().refHigh)}
              </span>
              <span class="detail-latest-delta-vs">
                vs {fmtShortDate(prev()!.sampledAt)}
                <span class="detail-latest-delta-year">{` '${String(new Date(prev()!.sampledAt).getFullYear()).slice(-2)}`}</span>
              </span>
            </div>
          </Show>
          <div class="detail-latest-date">{fmtDate(latest().sampledAt)}</div>
        </div>
      </div>

      <div class="chart chart--detail">
        <Sparkline
          data={props.rows}
          timeline={props.dates}
          height={240}
          unit={focalUnit()}
          variant="detail"
        />
        <Show when={props.dates.length > 0}>
          <DateAxis dates={props.dates} />
        </Show>
      </div>

      <table class="history">
        <thead>
          <tr>
            <th>Date</th>
            <th>
              Value
              <Show when={focalUnit()}>
                <span class="c-val-unit" title={unitTitle(focalUnit())}>
                  {" "}
                  ({focalUnit()})
                </span>
              </Show>
            </th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          <For each={rowsDesc()}>
            {(row) => {
              const rowDiffers =
                (row.refLow != null || row.refHigh != null) &&
                !rangesEqual(row, latest().refLow, latest().refHigh);
              const rowUnitDiffers = row.unit != null && row.unit !== focalUnit();
              const fc = flagClass(row.flag);
              const flagLabel =
                row.flag === "high" || row.flag === "abnormal"
                  ? "Above reference range"
                  : row.flag === "low"
                    ? "Below reference range"
                    : undefined;
              return (
                <tr class={fc}>
                  <td class="c-date" title={flagLabel}>
                    <a class="c-date-link" href={`/tests/${row.testId}`}>
                      {fmtDate(row.sampledAt)}
                    </a>
                    <Show when={flagLabel}>
                      <span class="sr-only">
                        {" — "}
                        {flagLabel}
                      </span>
                    </Show>
                  </td>
                  <td class={`c-val ${fc}`}>
                    {row.valueNumeric != null
                      ? fmtValue(
                          row.valueNumeric,
                          row.refLow ?? latest().refLow,
                          row.refHigh ?? latest().refHigh,
                        )
                      : (row.valueText ?? "—")}
                    <Show when={rowUnitDiffers}>
                      <span class="c-val-override" title="Different unit than the current default">
                        {" "}
                        {row.unit}
                      </span>
                    </Show>
                  </td>
                  <td class={`c-ref ${rowDiffers ? "is-different" : ""}`}>
                    <Show when={row.refLow != null || row.refHigh != null} fallback="—">
                      <span
                        class="c-ref-range"
                        title={
                          rowDiffers
                            ? "This panel used a different reference range than the current default."
                            : undefined
                        }
                      >
                        {row.refLow ?? "—"} – {row.refHigh ?? "—"}
                      </span>
                    </Show>
                  </td>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>
      <Show when={differingRanges()}>
        <p class="history-footnote">
          <span class="history-footnote-mark" aria-hidden="true">
            ·
          </span>
          Dotted entries indicate panels whose reference range differs from the current default. The
          lab may have recalibrated, or a different lab ran the panel.
        </p>
      </Show>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div class="detail-skeleton" aria-busy="true" aria-label="Loading biomarker history">
      <div class="detail-skeleton-head">
        <div class="skeleton skeleton-title" />
        <div class="skeleton skeleton-meta" />
        <div class="skeleton skeleton-description" />
      </div>
      <div class="skeleton skeleton-latest" />
      <div class="skeleton skeleton-chart" />
      <div class="skeleton skeleton-row" />
      <div class="skeleton skeleton-row" />
      <div class="skeleton skeleton-row" />
    </div>
  );
}
