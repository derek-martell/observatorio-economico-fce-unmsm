import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  LineChart,
  Quote,
} from 'lucide-react';
import {
  TOPIC_LABELS,
  type ChartPoint,
  type ObservatoryChart,
  type TopicId,
} from '../types/observatory';

export interface ChartGallerySectionProps {
  charts: ObservatoryChart[];
  loading: boolean;
}

const TOPIC_FILTERS: Array<{ id: TopicId | 'all'; label: string }> = [
  { id: 'all', label: 'Todos los ejes' },
  { id: 'macro_finanzas', label: TOPIC_LABELS.macro_finanzas },
  { id: 'mercado_laboral', label: TOPIC_LABELS.mercado_laboral },
  { id: 'sectorial_regional', label: TOPIC_LABELS.sectorial_regional },
  { id: 'politica_publica', label: TOPIC_LABELS.politica_publica },
];

const CHART_STYLES = `
.oe-charts {
  padding-block: clamp(2.5rem, 1.8rem + 2.5vw, 4rem);
  background: var(--surface, #FFFFFF);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-charts__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  margin-block-end: 1.5rem;
}

.oe-charts__eyebrow {
  margin: 0 0 0.3rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--data-deep, #215256);
}

.oe-charts__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.15rem);
  font-weight: 700;
  line-height: 1.18;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-charts__subtitle {
  margin: 0.45rem 0 0;
  font-size: 0.94rem;
  color: var(--ink-muted, #526071);
  max-inline-size: 62ch;
  text-wrap: pretty;
}

.oe-charts__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-block-end: 1.5rem;
}

.oe-charts__filter-pill {
  padding: 0.34rem 0.75rem;
  min-block-size: 2rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 999px;
  background: var(--paper, #F7F6F3);
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-charts__filter-pill:hover {
  border-color: var(--data, #2E6F73);
  color: var(--data-deep, #215256);
}

.oe-charts__filter-pill[aria-pressed='true'] {
  background: var(--data, #2E6F73);
  border-color: var(--data, #2E6F73);
  color: #FFFFFF;
}

.oe-charts__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

@media (min-width: 62rem) {
  .oe-charts__layout {
    grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr);
    gap: 1.75rem;
    align-items: start;
  }
}

.oe-charts__stage {
  background: var(--paper, #F7F6F3);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 4px solid var(--data, #2E6F73);
  border-radius: 4px;
  padding: clamp(1.1rem, 0.85rem + 1.1vw, 1.75rem);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.oe-charts__stage-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.75rem;
}

.oe-charts__num {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--data-deep, #215256);
}

.oe-charts__stage-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.2rem, 1.05rem + 0.65vw, 1.55rem);
  font-weight: 700;
  line-height: 1.22;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-charts__stage-sub {
  margin: 0.3rem 0 0;
  font-size: 0.88rem;
  line-height: 1.48;
  color: var(--ink-muted, #526071);
}

.oe-charts__inspector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  font-size: 0.84rem;
  min-block-size: 2.5rem;
}

.oe-charts__inspector-label {
  font-weight: 600;
  color: var(--ink, #1B2430);
}

.oe-charts__inspector-val {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--brand, #5C1422);
}

.oe-charts__svg-box {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  padding: 0.75rem;
  overflow-x: auto;
}

.oe-charts__svg-box svg {
  display: block;
  inline-size: 100%;
  block-size: auto;
  min-inline-size: 18rem;
}

.oe-charts__svg-point {
  cursor: pointer;
  outline: none;
}

.oe-charts__svg-point:focus-visible rect,
.oe-charts__svg-point:focus-visible circle {
  stroke: #1B2430;
  stroke-width: 2.5;
}

.oe-charts__meta-foot {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.78rem;
  line-height: 1.48;
  color: var(--ink-muted, #526071);
  border-block-start: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  padding-block-start: 0.75rem;
}

.oe-charts__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  padding-block-start: 0.25rem;
}

.oe-charts__action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.45rem 0.88rem;
  min-block-size: 2.2rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-charts__action-btn:hover {
  border-color: var(--brand, #5C1422);
  color: var(--brand, #5C1422);
}

.oe-charts__action-btn--primary {
  background: var(--ink, #1B2430);
  border-color: var(--ink, #1B2430);
  color: #FFFFFF;
}

.oe-charts__action-btn--primary:hover {
  background: var(--brand, #5C1422);
  border-color: var(--brand, #5C1422);
  color: #FFFFFF;
}

.oe-charts__data-details {
  font-size: 0.82rem;
  color: var(--ink-muted, #526071);
}

.oe-charts__data-details summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--data-deep, #215256);
  padding-block: 0.2rem;
}

.oe-charts__data-table {
  inline-size: 100%;
  border-collapse: collapse;
  margin-block-start: 0.5rem;
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
}

.oe-charts__data-table th,
.oe-charts__data-table td {
  padding: 0.42rem 0.65rem;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  text-align: start;
}

.oe-charts__data-table td:last-child,
.oe-charts__data-table th:last-child {
  text-align: end;
  font-variant-numeric: tabular-nums;
}

/* Selector rail */
.oe-charts__list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.oe-charts__item-btn {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  inline-size: 100%;
  padding: 0.9rem 1rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-inline-start: 3px solid transparent;
  border-radius: 4px;
  background: var(--paper, #F7F6F3);
  color: var(--ink, #1B2430);
  text-align: start;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.oe-charts__item-btn:hover {
  background: var(--surface-tint, #EFECE6);
}

.oe-charts__item-btn[aria-pressed='true'] {
  background: var(--surface, #FFFFFF);
  border-color: var(--data, #2E6F73);
  border-inline-start: 4px solid var(--brand, #5C1422);
}

.oe-charts__item-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--data-deep, #215256);
}

.oe-charts__item-title {
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.28;
  color: var(--ink, #1B2430);
}

.oe-charts__item-source {
  font-size: 0.74rem;
  color: var(--ink-subtle, #6B7785);
}

.oe-charts__empty {
  padding: 2rem 1.5rem;
  border: 1px dashed var(--line, rgba(27, 36, 48, 0.25));
  border-radius: 4px;
  background: var(--paper, #F7F6F3);
  text-align: center;
  color: var(--ink-muted, #526071);
}
`;

function formatNum(val: number): string {
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: Math.abs(val) < 10 && !Number.isInteger(val) ? 1 : 0,
    maximumFractionDigits: 2,
  }).format(val);
}

function truncateLabel(label: string, maxLen: number): string {
  return label.length > maxLen ? `${label.slice(0, maxLen - 1)}…` : label;
}

function computeNiceMax(val: number): number {
  if (val <= 0) return 10;
  const exp = Math.floor(Math.log10(val));
  const base = Math.pow(10, exp);
  const fraction = val / base;
  let nice = 10;
  if (fraction <= 1) nice = 1;
  else if (fraction <= 2) nice = 2;
  else if (fraction <= 2.5) nice = 2.5;
  else if (fraction <= 5) nice = 5;
  return nice * base;
}

interface InteractiveChartSvgProps {
  chart: ObservatoryChart;
  svgRef: RefObject<SVGSVGElement | null>;
  activeIndex: number | null;
  onSelectIndex: (idx: number | null) => void;
}

function InteractiveChartSvg({
  chart,
  svgRef,
  activeIndex,
  onSelectIndex,
}: InteractiveChartSvgProps) {
  const series: ChartPoint[] = chart.series;
  const values = series.map((d) => d.value);
  const rawMax = Math.max(...values, 0);
  const rawMin = Math.min(...values, 0);

  if (series.length === 0) return null;

  if (chart.chartType === 'horizontal_bar') {
    const width = 620;
    const rowH = 38;
    const padTop = 26;
    const padBottom = 34;
    const padLeft = 148;
    const padRight = 64;
    const plotW = width - padLeft - padRight;
    const height = Math.max(200, padTop + series.length * rowH + padBottom);
    const maxVal = computeNiceMax(Math.max(rawMax, 1));
    const ticks = [0, 0.25, 0.5, 0.75, 1];

    return (
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${chart.number}: ${chart.title}. Unidad: ${chart.unit}.`}
      >
        <rect width={width} height={height} fill="#FFFFFF" />
        {ticks.map((t) => {
          const x = padLeft + t * plotW;
          return (
            <g key={t}>
              <line
                x1={x}
                y1={padTop - 8}
                x2={x}
                y2={height - padBottom}
                stroke={t === 0 ? '#1B2430' : 'rgba(27,36,48,0.12)'}
                strokeWidth={t === 0 ? 1.2 : 1}
              />
              <text
                x={x}
                y={height - padBottom + 18}
                textAnchor="middle"
                fontSize="11"
                fill="#526071"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {formatNum(maxVal * t)}
              </text>
            </g>
          );
        })}

        {series.map((pt, i) => {
          const y = padTop + i * rowH + 5;
          const barH = 24;
          const w = Math.max((Math.max(pt.value, 0) / maxVal) * plotW, 2);
          const isSelected = activeIndex === i;
          const fill = pt.highlight
            ? '#5C1422'
            : isSelected
              ? '#1B2430'
              : '#2E6F73';

          return (
            <g
              key={`${pt.label}-${i}`}
              className="oe-charts__svg-point"
              tabIndex={0}
              role="button"
              aria-label={`${pt.label}: ${formatNum(pt.value)} ${chart.unit}`}
              onMouseEnter={() => onSelectIndex(i)}
              onFocus={() => onSelectIndex(i)}
              onMouseLeave={() => onSelectIndex(null)}
              onBlur={() => onSelectIndex(null)}
            >
              <text
                x={padLeft - 10}
                y={y + barH / 2 + 4}
                textAnchor="end"
                fontSize="12"
                fontWeight={isSelected || pt.highlight ? 700 : 500}
                fill="#1B2430"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {truncateLabel(pt.label, 20)}
              </text>
              <rect
                x={padLeft}
                y={y}
                width={w}
                height={barH}
                rx="2"
                fill={fill}
              />
              <text
                x={padLeft + w + 8}
                y={y + barH / 2 + 4}
                fontSize="11.5"
                fontWeight={700}
                fill={pt.highlight ? '#5C1422' : '#1B2430'}
                fontFamily="JetBrains Mono, monospace"
              >
                {formatNum(pt.value)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (chart.chartType === 'line') {
    const width = 620;
    const height = 270;
    const padTop = 30;
    const padBottom = 52;
    const padLeft = 56;
    const padRight = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const maxVal = computeNiceMax(rawMax === rawMin ? rawMax + 1 : rawMax);
    const minVal = rawMin < 0 ? -computeNiceMax(Math.abs(rawMin)) : 0;
    const range = Math.max(maxVal - minVal, 1);
    const ticks = [0, 0.25, 0.5, 0.75, 1];

    const getX = (i: number) =>
      series.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (series.length - 1)) * plotW;
    const getY = (val: number) => padTop + (1 - (val - minVal) / range) * plotH;

    const linePath = series
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.value).toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${getX(series.length - 1).toFixed(1)} ${getY(Math.max(minVal, 0)).toFixed(1)} L ${getX(0).toFixed(1)} ${getY(Math.max(minVal, 0)).toFixed(1)} Z`;

    return (
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${chart.number}: ${chart.title}. Unidad: ${chart.unit}.`}
      >
        <rect width={width} height={height} fill="#FFFFFF" />
        {ticks.map((t) => {
          const val = minVal + t * range;
          const y = getY(val);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={Math.abs(val) < 0.001 ? '#1B2430' : 'rgba(27,36,48,0.12)'}
                strokeWidth={Math.abs(val) < 0.001 ? 1.2 : 1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#526071"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatNum(val)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="rgba(46, 111, 115, 0.1)" />
        <path
          d={linePath}
          fill="none"
          stroke="#2E6F73"
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {series.map((pt, i) => {
          const cx = getX(i);
          const cy = getY(pt.value);
          const isSelected = activeIndex === i;
          return (
            <g
              key={`${pt.label}-${i}`}
              className="oe-charts__svg-point"
              tabIndex={0}
              role="button"
              aria-label={`${pt.label}: ${formatNum(pt.value)} ${chart.unit}`}
              onMouseEnter={() => onSelectIndex(i)}
              onFocus={() => onSelectIndex(i)}
              onMouseLeave={() => onSelectIndex(null)}
              onBlur={() => onSelectIndex(null)}
            >
              {isSelected && (
                <line
                  x1={cx}
                  y1={padTop}
                  x2={cx}
                  y2={height - padBottom}
                  stroke="rgba(92,20,34,0.35)"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 7 : pt.highlight ? 6 : 4.5}
                fill={pt.highlight || isSelected ? '#5C1422' : '#2E6F73'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy - 11}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isSelected || pt.highlight ? 700 : 600}
                fill={pt.highlight || isSelected ? '#5C1422' : '#1B2430'}
                fontFamily="JetBrains Mono, monospace"
              >
                {formatNum(pt.value)}
              </text>
              <text
                x={cx}
                y={height - padBottom + 20}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSelected ? 700 : 500}
                fill="#526071"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {truncateLabel(pt.label, 10)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Default: vertical bar chart
  const width = 620;
  const height = 270;
  const padTop = 32;
  const padBottom = 56;
  const padLeft = 56;
  const padRight = 24;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = computeNiceMax(Math.max(rawMax, 1));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const slotW = plotW / series.length;
  const barW = Math.min(Math.max(slotW * 0.58, 18), 64);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${chart.number}: ${chart.title}. Unidad: ${chart.unit}.`}
    >
      <rect width={width} height={height} fill="#FFFFFF" />
      {ticks.map((t) => {
        const y = padTop + (1 - t) * plotH;
        return (
          <g key={t}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke={t === 0 ? '#1B2430' : 'rgba(27,36,48,0.12)'}
              strokeWidth={t === 0 ? 1.2 : 1}
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#526071"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatNum(maxVal * t)}
            </text>
          </g>
        );
      })}

      {series.map((pt, i) => {
        const barH = Math.max((Math.max(pt.value, 0) / maxVal) * plotH, 3);
        const x = padLeft + i * slotW + (slotW - barW) / 2;
        const y = padTop + plotH - barH;
        const isSelected = activeIndex === i;
        const fill = pt.highlight
          ? '#5C1422'
          : isSelected
            ? '#1B2430'
            : '#2E6F73';

        return (
          <g
            key={`${pt.label}-${i}`}
            className="oe-charts__svg-point"
            tabIndex={0}
            role="button"
            aria-label={`${pt.label}: ${formatNum(pt.value)} ${chart.unit}`}
            onMouseEnter={() => onSelectIndex(i)}
            onFocus={() => onSelectIndex(i)}
            onMouseLeave={() => onSelectIndex(null)}
            onBlur={() => onSelectIndex(null)}
          >
            <rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx="2"
              fill={fill}
            />
            <text
              x={x + barW / 2}
              y={y - 7}
              textAnchor="middle"
              fontSize="11"
              fontWeight={isSelected || pt.highlight ? 700 : 600}
              fill={pt.highlight || isSelected ? '#5C1422' : '#1B2430'}
              fontFamily="JetBrains Mono, monospace"
            >
              {formatNum(pt.value)}
            </text>
            <text
              x={x + barW / 2}
              y={height - padBottom + 20}
              textAnchor="middle"
              fontSize="11"
              fontWeight={isSelected ? 700 : 500}
              fill="#526071"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {truncateLabel(pt.label, series.length > 6 ? 9 : 13)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ChartGallerySection({ charts, loading }: ChartGallerySectionProps) {
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activePointIdx, setActivePointIdx] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const filtered = useMemo(
    () =>
      charts.filter((c) => (topicFilter === 'all' ? true : c.topic === topicFilter)),
    [charts, topicFilter],
  );

  const activeChart = useMemo(() => {
    if (filtered.length === 0) return null;
    if (selectedId) {
      const found = filtered.find((c) => c.id === selectedId);
      if (found) return found;
    }
    return filtered.find((c) => c.featured) || filtered[0];
  }, [filtered, selectedId]);

  useEffect(() => {
    setActivePointIdx(null);
  }, [activeChart?.id]);

  const highlightedPoint =
    activeChart && activePointIdx !== null
      ? activeChart.series[activePointIdx] ?? null
      : activeChart?.series.find((s) => s.highlight) ?? activeChart?.series[0] ?? null;

  const handleDownloadSvg = () => {
    if (!svgRef.current || !activeChart) return;
    const serializer = new XMLSerializer();
    const rawSvg = serializer.serializeToString(svgRef.current);
    const wrapped = rawSvg.startsWith('<?xml')
      ? rawSvg
      : `<?xml version="1.0" encoding="UTF-8"?>\n${rawSvg}`;
    const blob = new Blob([wrapped], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = activeChart.number
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.download = `observatorio-fce-${slug || activeChart.id}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyCitation = async () => {
    if (!activeChart) return;
    const year = activeChart.publishedAt?.slice(0, 4) || '2026';
    const text = `Observatorio Económico FCE-UNMSM (${year}). ${activeChart.number}: ${activeChart.title}. Fuente: ${activeChart.source}.`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopiedId(activeChart.id);
    window.setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <>
      <style>{CHART_STYLES}</style>
      <section
        id="graficos"
        className="oe-charts"
        aria-labelledby="oe-charts-heading"
      >
        <div className="container">
          <div className="oe-charts__header">
            <div>
              <p className="oe-charts__eyebrow">Data Observatorio · Gráfico de la Semana</p>
              <h2 id="oe-charts-heading" className="oe-charts__title">
                Visualización de evidencia económica
              </h2>
              <p className="oe-charts__subtitle">
                Serie numerada de gráficos semanales reproducibles elaborados con fuentes oficiales
                del Perú. Pase el cursor o navegue con teclado sobre cada barra o punto para
                inspeccionar los valores exactos.
              </p>
            </div>
          </div>

          <div className="oe-charts__filters" role="group" aria-label="Filtrar gráficos por eje temático">
            {TOPIC_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="oe-charts__filter-pill"
                aria-pressed={topicFilter === f.id}
                onClick={() => setTopicFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="oe-charts__empty" aria-busy="true">
              Cargando galería de gráficos semanales...
            </div>
          ) : !activeChart ? (
            <div className="oe-charts__empty">
              No hay gráficos publicados para el eje temático seleccionado.
            </div>
          ) : (
            <div className="oe-charts__layout">
              <article className="oe-charts__stage">
                <div className="oe-charts__stage-top">
                  <span className="oe-charts__num">
                    {activeChart.number} · {TOPIC_LABELS[activeChart.topic]}
                  </span>
                  <span className="tag tag--data">{activeChart.unit}</span>
                </div>

                <div>
                  <h3 className="oe-charts__stage-title">{activeChart.title}</h3>
                  {activeChart.subtitle && (
                    <p className="oe-charts__stage-sub">{activeChart.subtitle}</p>
                  )}
                </div>

                <div className="oe-charts__inspector" aria-live="polite">
                  {highlightedPoint ? (
                    <>
                      <span className="oe-charts__inspector-label">
                        {highlightedPoint.label}
                        {highlightedPoint.highlight ? ' · Dato destacado' : ''}
                      </span>
                      <span className="oe-charts__inspector-val">
                        {formatNum(highlightedPoint.value)} ({activeChart.unit})
                      </span>
                    </>
                  ) : (
                    <span className="oe-charts__inspector-label">
                      Seleccione un punto del gráfico para ver su valor.
                    </span>
                  )}
                </div>

                <div className="oe-charts__svg-box">
                  <InteractiveChartSvg
                    chart={activeChart}
                    svgRef={svgRef}
                    activeIndex={activePointIdx}
                    onSelectIndex={setActivePointIdx}
                  />
                </div>

                <div className="oe-charts__meta-foot">
                  <span>
                    <strong>Fuente:</strong> {activeChart.source}
                  </span>
                  {activeChart.note && (
                    <span>
                      <strong>Nota metodológica:</strong> {activeChart.note}
                    </span>
                  )}
                </div>

                <div className="oe-charts__actions">
                  <button
                    type="button"
                    className="oe-charts__action-btn oe-charts__action-btn--primary"
                    onClick={handleDownloadSvg}
                  >
                    <Download size={14} aria-hidden="true" />
                    Descargar SVG
                  </button>
                  <button
                    type="button"
                    className="oe-charts__action-btn"
                    onClick={handleCopyCitation}
                    aria-live="polite"
                  >
                    {copiedId === activeChart.id ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        Cita copiada
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        <Quote size={13} aria-hidden="true" />
                        Copiar cita
                      </>
                    )}
                  </button>
                </div>

                <details className="oe-charts__data-details">
                  <summary>Ver tabla de valores ({activeChart.series.length} observaciones)</summary>
                  <table className="oe-charts__data-table">
                    <thead>
                      <tr>
                        <th scope="col">Categoría / Período</th>
                        <th scope="col">Valor ({activeChart.unit})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeChart.series.map((pt, i) => (
                        <tr key={`${pt.label}-${i}`}>
                          <td>
                            {pt.label}
                            {pt.highlight ? ' *' : ''}
                          </td>
                          <td>{formatNum(pt.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </article>

              <div className="oe-charts__list" role="group" aria-label="Seleccionar gráfico de la serie">
                {filtered.map((c) => {
                  const isActive = c.id === activeChart.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className="oe-charts__item-btn"
                      aria-pressed={isActive}
                      onClick={() => setSelectedId(c.id)}
                    >
                      <span className="oe-charts__item-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          {c.chartType === 'line' ? (
                            <LineChart size={13} aria-hidden="true" />
                          ) : (
                            <BarChart3 size={13} aria-hidden="true" />
                          )}
                          {c.number}
                        </span>
                        <span>{c.unit}</span>
                      </span>
                      <span className="oe-charts__item-title">{c.title}</span>
                      <span className="oe-charts__item-source">Fuente: {c.source}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
