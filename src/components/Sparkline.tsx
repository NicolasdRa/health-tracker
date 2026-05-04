import { For, Show, createSignal, onCleanup, onMount } from "solid-js";
import { isServer } from "solid-js/web";

export type SparklinePoint = {
  sampledAt: Date | number | string;
  valueNumeric: number | null;
  refLow: number | null;
  refHigh: number | null;
};

export const SPARK_VIEWBOX_WIDTH = 640;
export const SPARK_PAD_X = 14;

const fmtTooltipDate = (d: Date | number | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" });

export function Sparkline(props: {
  data: SparklinePoint[];
  /** Shared timeline across rows. If provided, the x-axis spans [min, max] of these dates
   *  and vertical gridlines are drawn at each. */
  timeline?: (Date | number | string)[];
  width?: number;
  height?: number;
  unit?: string | null;
  /** "detail" adds Y-axis labels, reference-range labels, hover crosshair, and a latest-point ring. */
  variant?: "inline" | "detail";
}) {
  const W = () => props.width ?? SPARK_VIEWBOX_WIDTH;
  const H = () => props.height ?? 80;
  const padX = SPARK_PAD_X;
  const padY = 10;
  const isDetail = () => props.variant === "detail";

  const [hovered, setHovered] = createSignal<number | null>(null);

  onMount(() => {
    if (isServer) return;
    const clear = () => setHovered(null);
    window.addEventListener("resize", clear);
    window.addEventListener("blur", clear);
    onCleanup(() => {
      window.removeEventListener("resize", clear);
      window.removeEventListener("blur", clear);
    });
  });

  const points = () => props.data.filter((d) => d.valueNumeric != null);

  const fmtTick = (v: number, step: number) => {
    if (Math.abs(step) >= 10) return v.toFixed(0);
    if (Math.abs(step) >= 1) return v.toFixed(1);
    return v.toFixed(2);
  };

  const timelineTs = () => {
    const list =
      props.timeline && props.timeline.length > 0
        ? props.timeline
        : points().map((p) => p.sampledAt);
    return list.map((d) => new Date(d).getTime()).sort((a, b) => a - b);
  };

  const scale = () => {
    const pts = points();
    if (!pts.length && (!props.timeline || props.timeline.length === 0)) return null;
    const vals = pts.map((p) => p.valueNumeric!);
    // Pick the most recent non-null ref range — labs occasionally revise reference ranges,
    // and the chart's "normal zone" should reflect the current panel's ranges, not the oldest.
    const ptsNewestFirst = [...pts].sort(
      (a, b) => new Date(b.sampledAt).getTime() - new Date(a.sampledAt).getTime(),
    );
    const refLow = ptsNewestFirst.find((p) => p.refLow != null)?.refLow ?? null;
    const refHigh = ptsNewestFirst.find((p) => p.refHigh != null)?.refHigh ?? null;
    const pool = [
      ...vals,
      ...(refLow != null ? [refLow] : []),
      ...(refHigh != null ? [refHigh] : []),
    ];
    const hasY = pool.length > 0;
    const yMin = hasY ? Math.min(...pool) : 0;
    const yMax = hasY ? Math.max(...pool) : 1;
    const pad = (yMax - yMin) * 0.15 || Math.max(Math.abs(yMax) * 0.1, 1);

    const ts = timelineTs();
    const t0 = ts[0];
    const tN = ts[ts.length - 1];
    const tSpan = Math.max(tN - t0, 1);

    const x = (t: Date | number | string) =>
      padX + ((new Date(t).getTime() - t0) / tSpan) * (W() - padX * 2);
    const y = (v: number) =>
      H() - padY - ((v - (yMin - pad)) / (yMax - yMin + pad * 2)) * (H() - padY * 2);

    return { refLow, refHigh, x, y, ts, yMin, yMax };
  };

  /** Three evenly spaced Y ticks across the data's actual min→max (not the padded range). */
  const yTicks = () => {
    const s = scale();
    if (!s) return [] as { value: number; yPx: number; label: string }[];
    const { yMin, yMax } = s;
    if (yMax === yMin) return [];
    const step = (yMax - yMin) / 2;
    return [yMin, yMin + step, yMax].map((v) => ({
      value: v,
      yPx: s.y(v),
      label: fmtTick(v, step),
    }));
  };

  /** Index of the latest point in points() by sampledAt — used for accent ring in detail variant. */
  const latestIdx = () => {
    const pts = points();
    if (pts.length === 0) return -1;
    let idx = 0;
    let max = new Date(pts[0].sampledAt).getTime();
    for (let i = 1; i < pts.length; i++) {
      const t = new Date(pts[i].sampledAt).getTime();
      if (t > max) {
        max = t;
        idx = i;
      }
    }
    return idx;
  };

  const classify = (p: SparklinePoint) => {
    const high = p.refHigh != null && p.valueNumeric! > p.refHigh;
    const low = p.refLow != null && p.valueNumeric! < p.refLow;
    return high ? "high" : low ? "low" : "ok";
  };

  return (
    <Show
      when={scale()}
      fallback={
        <span class="muted" style={{ "font-size": "0.75rem" }}>
          no data
        </span>
      }
    >
      {(s) => (
        <div class={`spark-wrap ${isDetail() ? "spark-wrap--detail" : ""}`}>
          <svg
            viewBox={`0 0 ${W()} ${H()}`}
            preserveAspectRatio="none"
            style={{ width: "100%", height: `${H()}px`, display: "block", overflow: "visible" }}
          >
            <Show when={isDetail()}>
              <For each={yTicks()}>
                {(t) => (
                  <line
                    x1={padX}
                    x2={W() - padX}
                    y1={t.yPx}
                    y2={t.yPx}
                    stroke="var(--rule)"
                    stroke-width={1}
                    opacity={0.45}
                    vector-effect="non-scaling-stroke"
                  />
                )}
              </For>
            </Show>

            <Show when={s().refHigh != null || s().refLow != null}>
              {(() => {
                const top = s().refHigh != null ? s().y(s().refHigh!) : padY;
                const bottom = s().refLow != null ? s().y(s().refLow!) : H() - padY;
                return (
                  <>
                    {/* Outside-band zones: almost imperceptible status tint, reads subconsciously.
                         Only rendered for detail variant; the 56px inline sparklines stay clean. */}
                    <Show when={isDetail() && s().refHigh != null}>
                      <rect
                        x={padX}
                        y={padY}
                        width={W() - padX * 2}
                        height={Math.max(top - padY, 0)}
                        fill="var(--status-high)"
                        opacity={0.05}
                      />
                    </Show>
                    <Show when={isDetail() && s().refLow != null}>
                      <rect
                        x={padX}
                        y={bottom}
                        width={W() - padX * 2}
                        height={Math.max(H() - padY - bottom, 0)}
                        fill="var(--status-low)"
                        opacity={0.05}
                      />
                    </Show>
                    <rect
                      x={padX}
                      y={top}
                      width={W() - padX * 2}
                      height={Math.max(bottom - top, 0)}
                      fill="var(--ref-band)"
                      opacity={isDetail() ? 0.22 : 0.09}
                    />
                    <Show when={isDetail() && s().refHigh != null}>
                      <line
                        x1={padX}
                        x2={W() - padX}
                        y1={s().y(s().refHigh!)}
                        y2={s().y(s().refHigh!)}
                        stroke="var(--ref-band)"
                        stroke-width={1}
                        opacity={0.9}
                        stroke-dasharray="4 3"
                        vector-effect="non-scaling-stroke"
                      />
                    </Show>
                    <Show when={isDetail() && s().refLow != null}>
                      <line
                        x1={padX}
                        x2={W() - padX}
                        y1={s().y(s().refLow!)}
                        y2={s().y(s().refLow!)}
                        stroke="var(--ref-band)"
                        stroke-width={1}
                        opacity={0.9}
                        stroke-dasharray="4 3"
                        vector-effect="non-scaling-stroke"
                      />
                    </Show>
                  </>
                );
              })()}
            </Show>

            <Show when={props.timeline && props.timeline.length > 0}>
              <For each={s().ts}>
                {(t) => (
                  <line
                    x1={s().x(t)}
                    x2={s().x(t)}
                    y1={padY}
                    y2={H() - padY}
                    stroke="var(--border-soft)"
                    stroke-width={1}
                    opacity={0.7}
                    vector-effect="non-scaling-stroke"
                  />
                )}
              </For>
            </Show>

            <Show when={isDetail() && hovered() !== null && points()[hovered()!]}>
              {(() => {
                const p = points()[hovered()!];
                const cx = s().x(p.sampledAt);
                return (
                  <line
                    x1={cx}
                    x2={cx}
                    y1={padY}
                    y2={H() - padY}
                    stroke="var(--text-soft)"
                    stroke-width={1}
                    opacity={0.35}
                    vector-effect="non-scaling-stroke"
                  />
                );
              })()}
            </Show>

            <Show when={points().length > 1}>
              <path
                d={points()
                  .map(
                    (p, i) =>
                      `${i === 0 ? "M" : "L"}${s().x(p.sampledAt).toFixed(1)},${s().y(p.valueNumeric!).toFixed(1)}`,
                  )
                  .join(" ")}
                fill="none"
                stroke="var(--text-soft)"
                stroke-width={1.1}
                stroke-linejoin="round"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
              />
            </Show>

            <For each={points()}>
              {(p, i) => {
                const cx = s().x(p.sampledAt);
                const cy = s().y(p.valueNumeric!);
                const kind = classify(p);
                const isHovered = () => hovered() === i();
                const isLatest = () => isDetail() && i() === latestIdx();
                return (
                  <g
                    role="img"
                    style={{ cursor: "default" }}
                    onMouseEnter={() => setHovered(i())}
                    onMouseLeave={() => setHovered(null)}
                    onPointerLeave={() => setHovered(null)}
                    onPointerCancel={() => setHovered(null)}
                    onFocus={() => setHovered(i())}
                    onBlur={() => setHovered(null)}
                    tabindex="0"
                  >
                    <title>
                      {fmtTooltipDate(p.sampledAt)}: {p.valueNumeric}
                      {props.unit ? ` ${props.unit}` : ""}
                      {kind === "high"
                        ? " (above range)"
                        : kind === "low"
                          ? " (below range)"
                          : " (in range)"}
                    </title>
                    {/* enlarged invisible hit target */}
                    <circle cx={cx} cy={cy} r={10} fill="transparent" />
                    <Show when={isLatest()}>
                      {/* Double ring, target style — inner is the visible marker, outer is the halo.
                           Bumped stroke + opacity after the ring read as near-invisible in critique v2. */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill="none"
                        stroke="var(--accent)"
                        stroke-width={1.2}
                        opacity={0.95}
                        vector-effect="non-scaling-stroke"
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={8}
                        fill="none"
                        stroke="var(--accent)"
                        stroke-width={1}
                        opacity={0.35}
                        vector-effect="non-scaling-stroke"
                      />
                    </Show>
                    {kind === "high" && (
                      <circle cx={cx} cy={cy} r={isHovered() ? 4 : 3} fill="var(--status-high)" />
                    )}
                    {kind === "low" && (
                      <circle cx={cx} cy={cy} r={isHovered() ? 4 : 3} fill="var(--status-low)" />
                    )}
                    {kind === "ok" && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered() ? 3.4 : 2.4}
                        fill={isHovered() ? "var(--text-soft)" : "var(--bg)"}
                        stroke="var(--text-soft)"
                        stroke-width={1.1}
                        vector-effect="non-scaling-stroke"
                      />
                    )}
                  </g>
                );
              }}
            </For>
          </svg>

          <Show when={isDetail()}>
            <For each={yTicks()}>
              {(t) => (
                <div class="spark-yaxis-label" style={{ top: `${t.yPx}px` }}>
                  {t.label}
                </div>
              )}
            </For>
          </Show>

          <Show when={isDetail() && s().refLow != null}>
            <div
              class="spark-ref-label spark-ref-label--low"
              style={{ top: `${s().y(s().refLow!)}px` }}
            >
              <span class="spark-ref-dot" aria-hidden="true">
                low
              </span>
              <span class="spark-ref-val">{s().refLow!}</span>
            </div>
          </Show>
          <Show when={isDetail() && s().refHigh != null}>
            <div
              class="spark-ref-label spark-ref-label--high"
              style={{ top: `${s().y(s().refHigh!)}px` }}
            >
              <span class="spark-ref-dot" aria-hidden="true">
                high
              </span>
              <span class="spark-ref-val">{s().refHigh!}</span>
            </div>
          </Show>

          <Show when={hovered() !== null && points()[hovered()!]}>
            {(() => {
              const p = points()[hovered()!];
              const kind = classify(p);
              const xFrac = (s().x(p.sampledAt) / W()) * 100;
              const yPx = s().y(p.valueNumeric!);
              const below = yPx < H() * 0.4;
              return (
                <div
                  class={`spark-readout ${below ? "is-below" : ""}`}
                  style={{ left: `${xFrac}%`, top: `${yPx}px` }}
                >
                  <span
                    class={`num ${kind === "high" ? "is-high" : kind === "low" ? "is-low" : ""}`}
                  >
                    {p.valueNumeric}
                  </span>
                  <Show when={props.unit}>
                    <span class="unit">{props.unit}</span>
                  </Show>
                  <span class="date">{fmtTooltipDate(p.sampledAt)}</span>
                </div>
              );
            })()}
          </Show>
        </div>
      )}
    </Show>
  );
}

/** A horizontal date axis that shares geometry (padding, width) with Sparkline, so
 *  ticks align with data points. HTML overlay — no SVG aspect distortion. */
export function DateAxis(props: { dates: (Date | number | string)[] }) {
  const W = SPARK_VIEWBOX_WIDTH;
  const padX = SPARK_PAD_X;

  const [narrow, setNarrow] = createSignal(false);
  onMount(() => {
    if (isServer) return;
    const mql = window.matchMedia("(max-width: 720px)");
    const update = () => setNarrow(mql.matches);
    update();
    mql.addEventListener("change", update);
    onCleanup(() => mql.removeEventListener("change", update));
  });

  const sorted = () =>
    [...props.dates].map((d) => new Date(d)).sort((a, b) => a.getTime() - b.getTime());

  const xPct = (d: Date) => {
    const list = sorted();
    const t0 = list[0].getTime();
    const tN = list[list.length - 1].getTime();
    const tSpan = Math.max(tN - t0, 1);
    return ((padX + ((d.getTime() - t0) / tSpan) * (W - padX * 2)) / W) * 100;
  };

  const fmtDay = (d: Date) => d.getDate().toString().padStart(2, "0");
  const fmtMon = (d: Date) => d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
  const fmtYr2 = (d: Date) => `'${d.getFullYear().toString().slice(-2)}`;

  /** Greedy two-row stagger. On narrow viewports, collisions are tighter so the threshold
   *  must be larger — at 420px each label needs roughly 14–16% of the x-range to stand
   *  clear of its neighbors. Desktop (>720px) stays at 6% because stacked labels are narrow. */
  const threshold = () => (narrow() ? 15 : 6);

  type Placed = { date: Date; xPct: number; row: 0 | 1 | null; showYear: boolean };

  const laid = (): Placed[] => {
    const list = sorted();
    let lastRow0 = -Infinity;
    let lastRow1 = -Infinity;
    let lastShownYear: number | null = null;
    const t = threshold();
    return list.map((d) => {
      const pct = xPct(d);
      let row: 0 | 1 | null;
      if (pct - lastRow0 >= t) {
        row = 0;
        lastRow0 = pct;
      } else if (pct - lastRow1 >= t) {
        row = 1;
        lastRow1 = pct;
      } else {
        row = null;
      }
      const year = d.getFullYear();
      const showYear = row !== null && year !== lastShownYear;
      if (row !== null) lastShownYear = year;
      return { date: d, xPct: pct, row, showYear };
    });
  };

  const axisHeight = () => {
    const items = laid();
    const hasRow1 = items.some((p) => p.row === 1);
    // row 0 top=9, day=13, gap=2, month=10 → bottom 34
    // row 1 top=42, same stack → bottom 67
    return (hasRow1 ? 67 : 34) + 4;
  };

  const anchorFor = (pct: number): { translate: string; anchor: "left" | "center" | "right" } => {
    if (pct < 5) return { translate: "translateX(0)", anchor: "left" };
    if (pct > 95) return { translate: "translateX(-100%)", anchor: "right" };
    return { translate: "translateX(-50%)", anchor: "center" };
  };

  return (
    <Show when={sorted().length > 0}>
      <div class="date-axis" style={{ height: `${axisHeight()}px` }}>
        <For each={laid()}>
          {(p) => (
            <>
              <div class="date-axis-tick" style={{ left: `${p.xPct}%` }} />
              <Show when={p.row !== null}>
                {(() => {
                  const a = anchorFor(p.xPct);
                  const top = p.row === 0 ? 9 : 42;
                  return (
                    <div
                      class="date-axis-label"
                      data-anchor={a.anchor}
                      style={{ left: `${p.xPct}%`, top: `${top}px`, transform: a.translate }}
                    >
                      <div class="date-day">{fmtDay(p.date)}</div>
                      <div class="date-month-line">
                        <span class="date-month">{fmtMon(p.date)}</span>
                        <Show when={p.showYear && p.row === 0}>
                          <span class="date-year">{fmtYr2(p.date)}</span>
                        </Show>
                      </div>
                    </div>
                  );
                })()}
              </Show>
            </>
          )}
        </For>
      </div>
    </Show>
  );
}
