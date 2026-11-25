import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

// Small charts drawn as SVG by hand. A charting library would be the
// heaviest thing on the first screen; these are a few hundred lines, follow
// the theme through CSS variables, and each carries its numbers as a table
// for screen readers.

interface Point {
  label: string;
  /** The exact label for the tooltip and the table ("Nov 2026", "5:30 pm"). */
  detail?: string;
  value: number;
}

/** The widest a 10px axis character runs in Geist, for deciding which labels fit. */
const CHAR_W = 6;

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

/**
 * The chart's own width in pixels, so the SVG is drawn 1:1. A viewBox
 * stretched to fit would squash the axis labels sideways on a narrow panel.
 */
function useWidth(fallback = 600) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(120, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function SrTable({ caption, points, format }: { caption: string; points: Point[]; format: (v: number) => string }) {
  return (
    // The wrapper is what is hidden: a table ignores the 1px width sr-only
    // gives it and would widen the page by its longest row.
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <th scope="row">{p.detail ?? p.label}</th>
              <td>{format(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tip({ x, children, width }: { x: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x, 60), width - 60);
  return (
    <div className="bg-popover text-popover-foreground pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full rounded-md border px-2 py-1 text-xs whitespace-nowrap shadow-sm" style={{ left }}>
      {children}
    </div>
  );
}

/** Vertical bars, one per point. The last bar is the current period and is drawn in the accent. */
export function BarChart({ points, format, caption, height = 160, className, highlightLast = true }: { points: Point[]; format: (v: number) => string; caption: string; height?: number; className?: string; highlightLast?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const [ref, W] = useWidth();
  const max = niceMax(Math.max(...points.map((p) => p.value), 0));
  const H = height;
  const pad = { l: 44, r: 4, t: 8, b: 22 };
  const bw = (W - pad.l - pad.r) / Math.max(points.length, 1);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const ticks = [0, max / 2, max];
  // A label is wider than a bar once there are more than a dozen, so only
  // every nth is drawn, counted back from the last so the current period
  // always carries its name. The tooltip and the table still name every bar.
  const labelW = Math.max(...points.map((p) => p.label.length), 1) * CHAR_W;
  const labelEvery = Math.max(1, Math.ceil((labelW + 10) / bw));
  const labelX = (i: number) => Math.min(Math.max(pad.l + i * bw + bw / 2, pad.l + labelW / 2), W - labelW / 2);
  return (
    <div ref={ref} className={cn('relative', className)}>
      <svg viewBox={`0 0 ${String(W)} ${String(H)}`} className="w-full overflow-visible" role="img" aria-label={caption} style={{ height }} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray={t === 0 ? undefined : '2 4'} vectorEffect="non-scaling-stroke" />
            <text x={pad.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[10px] tabular-nums">
              {format(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const h = Math.max(1, H - pad.b - y(p.value));
          const last = highlightLast && i === points.length - 1;
          return (
            <g key={i} onPointerEnter={() => setHover(i)}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              <rect x={pad.l + i * bw + bw * 0.2} y={H - pad.b - h} width={bw * 0.6} height={h} rx="1.5" className={cn(last ? 'fill-chart-1' : 'fill-chart-3', hover === i && 'fill-chart-2')} />
              {(points.length - 1 - i) % labelEvery === 0 ? (
                <text x={labelX(i)} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                  {p.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {hover !== null ? (
        <Tip x={pad.l + hover * bw + bw / 2} width={W}>
          <span className="text-muted-foreground">{points[hover].detail ?? points[hover].label}</span> <span className="font-medium tabular-nums">{format(points[hover].value)}</span>
        </Tip>
      ) : null}
      <SrTable caption={caption} points={points} format={format} />
    </div>
  );
}

/**
 * A line over time, with an optional threshold drawn as a dashed rule.
 * Gaps (null values, a shop that was down) break the line rather than
 * pretending to be zero.
 */
export function LineChart({
  points,
  format,
  caption,
  height = 120,
  threshold,
  tone = 'accent',
  className,
  area = true,
}: {
  points: (Omit<Point, 'value'> & { value: number | null })[];
  format: (v: number) => string;
  caption: string;
  height?: number;
  threshold?: { value: number; label: string };
  tone?: 'accent' | 'warning' | 'danger';
  className?: string;
  area?: boolean;
}) {
  const gid = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const [ref, W] = useWidth();
  const values = points.map((p) => p.value).filter((v): v is number => v !== null);
  const max = niceMax(Math.max(...values, threshold?.value ?? 0, 0) * 1.1);
  const H = height;
  const pad = { l: 40, r: 4, t: 8, b: 20 };
  const x = (i: number) => pad.l + (i / Math.max(points.length - 1, 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const segments = useMemo(() => {
    const out: string[] = [];
    let cur = '';
    points.forEach((p, i) => {
      if (p.value === null) {
        if (cur) out.push(cur);
        cur = '';
        return;
      }
      cur += `${cur ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`;
    });
    if (cur) out.push(cur);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, max, H, W]);
  const stroke = tone === 'danger' ? 'stroke-destructive' : tone === 'warning' ? 'stroke-warning' : 'stroke-chart-1';
  const fill = tone === 'danger' ? 'var(--destructive)' : tone === 'warning' ? 'var(--warning)' : 'var(--chart-1)';
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(W / 90)));
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  };
  return (
    <div ref={ref} className={cn('relative', className)}>
      <svg viewBox={`0 0 ${String(W)} ${String(H)}`} className="w-full overflow-visible" style={{ height }} role="img" aria-label={caption} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={fill} stopOpacity="0.18" />
            <stop offset="1" stopColor={fill} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, max / 2, max].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray={t === 0 ? undefined : '2 4'} vectorEffect="non-scaling-stroke" />
            <text x={pad.l - 6} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[10px] tabular-nums">
              {format(t)}
            </text>
          </g>
        ))}
        {threshold ? (
          <g>
            <line x1={pad.l} x2={W - pad.r} y1={y(threshold.value)} y2={y(threshold.value)} className="stroke-destructive/60" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <text x={W - pad.r} y={y(threshold.value) - 4} textAnchor="end" className="fill-destructive text-[10px]">
              {threshold.label}
            </text>
          </g>
        ) : null}
        {area
          ? segments.map((d, i) => {
              const first = /^M([\d.]+)/.exec(d)?.[1] ?? '0';
              const last = /([\d.]+),[\d.]+$/.exec(d)?.[1] ?? '0';
              return <path key={`a${String(i)}`} d={`${d}L${last},${String(H - pad.b)}L${first},${String(H - pad.b)}Z`} fill={`url(#${gid})`} />;
            })
          : null}
        {segments.map((d, i) => (
          <path key={i} d={d} fill="none" className={stroke} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={i} x={x(i)} y={H - 5} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} className="fill-muted-foreground text-[10px]">
              {p.label}
            </text>
          ) : null,
        )}
        {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} className="stroke-foreground/30" vectorEffect="non-scaling-stroke" /> : null}
      </svg>
      {hover !== null ? (
        <Tip x={x(hover)} width={W}>
          <span className="text-muted-foreground">{points[hover].detail ?? points[hover].label}</span>{' '}
          <span className="font-medium tabular-nums">{points[hover].value === null ? 'No answer' : format(points[hover].value)}</span>
        </Tip>
      ) : null}
      <SrTable caption={caption} points={points.map((p) => ({ ...p, value: p.value ?? NaN }))} format={(v) => (Number.isNaN(v) ? 'No answer' : format(v))} />
    </div>
  );
}

/** A tiny trend line for a table row. Values below zero mean "no answer" and show as a gap. */
export function Sparkline({ values, className, label }: { values: number[]; className?: string; label: string }) {
  const max = Math.max(...values, 1);
  const W = 80;
  const H = 20;
  let d = '';
  values.forEach((v, i) => {
    const x = (i / Math.max(values.length - 1, 1)) * W;
    if (v < 0) {
      d += ' ';
      return;
    }
    const yv = H - 2 - (v / max) * (H - 4);
    d += `${d.endsWith(' ') || !d ? 'M' : 'L'}${x.toFixed(1)},${yv.toFixed(1)}`;
  });
  const gaps = values.some((v) => v < 0);
  return (
    <svg viewBox={`0 0 ${String(W)} ${String(H)}`} className={cn('h-5 w-20', className)} role="img" aria-label={label}>
      <path d={d.trim()} fill="none" className={gaps ? 'stroke-destructive' : 'stroke-column-strong'} strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}

/** A bar out of 100, for disk and memory. Turns amber, then red, as it fills. */
export function Meter({ value, label, warn = 80, danger = 90, className }: { value: number; label: string; warn?: number; danger?: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
        <div className={cn('h-full rounded-full', value >= danger ? 'bg-destructive' : value >= warn ? 'bg-warning' : 'bg-column-strong')} style={{ width: `${String(Math.min(100, value))}%` }} />
      </div>
      <span className={cn('w-9 text-right text-xs tabular-nums', value >= danger ? 'text-destructive font-medium' : value >= warn ? 'text-warning font-medium' : 'text-muted-foreground')}>{value}%</span>
    </div>
  );
}
