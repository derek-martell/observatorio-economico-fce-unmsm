import { ArrowRight, BarChart3, Calendar, Hash, UserCheck } from 'lucide-react';
import {
  CATEGORY_LABELS,
  TOPIC_LABELS,
  type ObservatoryChart,
  type Publication,
  type TopicId,
} from '../types/observatory';

export interface HeroSectionProps {
  featuredPub: Publication | null;
  latestPubs: Publication[];
  featuredChart: ObservatoryChart | null;
  onOpenPublication: (pub: Publication) => void;
  onSelectTopic: (topic: TopicId | 'all') => void;
}

const TRENDING_TAGS: Array<{ label: string; topic: TopicId }> = [
  { label: '#MercadoLaboral', topic: 'mercado_laboral' },
  { label: '#ENAHO', topic: 'mercado_laboral' },
  { label: '#PolíticaFiscal', topic: 'politica_publica' },
  { label: '#Chancay', topic: 'sectorial_regional' },
  { label: '#BCRP', topic: 'macro_finanzas' },
];

const HERO_STYLES = `
.oe-hero {
  background: var(--paper, #F7F6F3);
  padding-block: clamp(1.75rem, 1.25rem + 2vw, 3rem);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.75rem;
  align-items: start;
}

@media (min-width: 60rem) {
  .oe-hero__grid {
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    gap: 2.25rem;
  }
}

.oe-hero__lead {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 4px solid var(--brand, #5C1422);
  border-radius: 4px;
  padding: clamp(1.25rem, 0.9rem + 1.4vw, 2.25rem);
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.oe-hero__meta-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}

.oe-hero__kicker {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand, #5C1422);
}

.oe-hero__code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.18rem 0.5rem;
  border-radius: 3px;
  background: var(--surface-tint, #EFECE6);
  color: var(--ink, #1B2430);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
}

.oe-hero__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.65rem, 1.25rem + 1.8vw, 2.55rem);
  font-weight: 700;
  line-height: 1.16;
  letter-spacing: -0.02em;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-hero__subtitle {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.02rem, 0.95rem + 0.35vw, 1.22rem);
  font-weight: 400;
  line-height: 1.45;
  color: var(--ink-muted, #526071);
  text-wrap: pretty;
}

.oe-hero__summary {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.62;
  color: var(--ink, #1B2430);
  max-inline-size: 65ch;
  text-wrap: pretty;
}

.oe-hero__byline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.25rem;
  padding-block: 0.85rem;
  border-block: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  font-size: 0.84rem;
  color: var(--ink-muted, #526071);
}

.oe-hero__byline-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.oe-hero__byline strong {
  color: var(--ink, #1B2430);
  font-weight: 600;
}

.oe-hero__lead-footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.1rem;
  align-items: end;
}

@media (min-width: 44rem) {
  .oe-hero__lead-footer--with-chart {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 1.5rem;
  }
}

.oe-hero__cta-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  align-items: center;
}

.oe-hero__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.68rem 1.25rem;
  min-block-size: 2.65rem;
  border: 1px solid var(--brand, #5C1422);
  border-radius: 4px;
  background: var(--brand, #5C1422);
  color: #FFFFFF;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.oe-hero__cta:hover {
  background: var(--brand-deep, #430D18);
  border-color: var(--brand-deep, #430D18);
}

.oe-hero__cta-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.68rem 1.05rem;
  min-block-size: 2.65rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.oe-hero__cta-secondary:hover {
  background: var(--surface-tint, #EFECE6);
  border-color: var(--ink-subtle, #6B7785);
}

.oe-hero__mini-chart {
  background: var(--paper, #F7F6F3);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  text-decoration: none;
  color: inherit;
  transition: border-color 140ms ease;
}

.oe-hero__mini-chart:hover {
  border-color: var(--data, #2E6F73);
}

.oe-hero__mini-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--data-deep, #215256);
}

.oe-hero__mini-title {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink, #1B2430);
}

.oe-hero__mini-source {
  margin: 0;
  font-size: 0.7rem;
  color: var(--ink-subtle, #6B7785);
}

/* Right rail: Lo nuevo */
.oe-hero__rail {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.oe-hero__rail-box {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 3px solid var(--ink, #1B2430);
  border-radius: 4px;
  padding: 1.2rem 1.25rem;
}

.oe-hero__rail-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  padding-block-end: 0.7rem;
  margin-block-end: 0.4rem;
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-hero__rail-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.22rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
}

.oe-hero__rail-link {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--brand, #5C1422);
  text-decoration: none;
}

.oe-hero__rail-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.18rem;
}

.oe-hero__feed {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.oe-hero__feed-item {
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
}

.oe-hero__feed-item:last-child {
  border-block-end: 0;
}

.oe-hero__feed-btn {
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  gap: 0.65rem;
  inline-size: 100%;
  padding-block: 0.85rem;
  padding-inline: 0.25rem;
  border: 0;
  background: transparent;
  text-align: start;
  cursor: pointer;
  color: inherit;
  transition: background-color 140ms ease;
}

.oe-hero__feed-btn:hover {
  background: var(--paper, #F7F6F3);
}

.oe-hero__feed-btn:hover .oe-hero__feed-headline {
  color: var(--brand, #5C1422);
}

.oe-hero__feed-rank {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.05rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  color: var(--brand, #5C1422);
}

.oe-hero__feed-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-inline-size: 0;
}

.oe-hero__feed-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.6rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--data-deep, #215256);
}

.oe-hero__feed-date {
  color: var(--ink-subtle, #6B7785);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.oe-hero__feed-headline {
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 0.96rem;
  font-weight: 600;
  line-height: 1.32;
  color: var(--ink, #1B2430);
  transition: color 140ms ease;
}

.oe-hero__tags-box {
  background: var(--surface-tint, #EFECE6);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  padding: 1rem 1.15rem;
}

.oe-hero__tags-title {
  margin: 0 0 0.6rem;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted, #526071);
}

.oe-hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.oe-hero__tag-chip {
  padding: 0.3rem 0.65rem;
  min-block-size: 1.9rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 999px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
}

.oe-hero__tag-chip:hover {
  border-color: var(--brand, #5C1422);
  color: var(--brand, #5C1422);
  background: var(--brand-tint, #F4E8EA);
}

.oe-hero__empty-note {
  margin: 0.5rem 0 0;
  font-size: 0.88rem;
  color: var(--ink-muted, #526071);
  line-height: 1.5;
}
`;

function formatDateEs(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function MiniChartSnippet({ chart }: { chart: ObservatoryChart }) {
  const series = chart.series.slice(0, 6);
  if (series.length === 0) return null;

  const width = 260;
  const height = 74;
  const padX = 10;
  const padTop = 8;
  const padBottom = 10;
  const values = series.map((d) => d.value);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const range = Math.max(maxVal - minVal, 1);

  return (
    <a className="oe-hero__mini-chart" href="#graficos" aria-label={`Ver gráfico completo: ${chart.title}`}>
      <span className="oe-hero__mini-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <BarChart3 size={13} aria-hidden="true" />
          {chart.number}
        </span>
        <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}>{chart.unit}</span>
      </span>
      <p className="oe-hero__mini-title">{chart.title}</p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height="64"
        role="img"
        aria-label={`Vista previa de ${chart.title}`}
        style={{ display: 'block', maxInlineSize: '100%' }}
      >
        <line
          x1={padX}
          y1={height - padBottom}
          x2={width - padX}
          y2={height - padBottom}
          stroke="rgba(27,36,48,0.16)"
          strokeWidth="1"
        />
        {chart.chartType === 'line' ? (
          <>
            <polyline
              fill="none"
              stroke="#2E6F73"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={series
                .map((pt, i) => {
                  const x =
                    series.length === 1
                      ? width / 2
                      : padX + (i / (series.length - 1)) * (width - padX * 2);
                  const y =
                    padTop + (1 - (pt.value - minVal) / range) * (height - padTop - padBottom);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ')}
            />
            {series.map((pt, i) => {
              const x =
                series.length === 1
                  ? width / 2
                  : padX + (i / (series.length - 1)) * (width - padX * 2);
              const y =
                padTop + (1 - (pt.value - minVal) / range) * (height - padTop - padBottom);
              return (
                <circle
                  key={`${pt.label}-${i}`}
                  cx={x}
                  cy={y}
                  r={pt.highlight ? 4 : 2.8}
                  fill={pt.highlight ? '#5C1422' : '#2E6F73'}
                />
              );
            })}
          </>
        ) : (
          series.map((pt, i) => {
            const slotW = (width - padX * 2) / series.length;
            const barW = Math.max(slotW * 0.62, 10);
            const barH = Math.max(
              ((pt.value - Math.min(0, minVal)) / Math.max(maxVal - Math.min(0, minVal), 1)) *
                (height - padTop - padBottom),
              4,
            );
            const x = padX + i * slotW + (slotW - barW) / 2;
            const y = height - padBottom - barH;
            return (
              <rect
                key={`${pt.label}-${i}`}
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="2"
                fill={pt.highlight ? '#5C1422' : '#2E6F73'}
              />
            );
          })
        )}
      </svg>
      <p className="oe-hero__mini-source">Fuente: {chart.source}</p>
    </a>
  );
}

export function HeroSection({
  featuredPub,
  latestPubs,
  featuredChart,
  onOpenPublication,
  onSelectTopic,
}: HeroSectionProps) {
  const railItems = latestPubs.slice(0, 4);

  const handleTagClick = (topic: TopicId) => {
    onSelectTopic(topic);
    const el = document.getElementById('publicaciones');
    if (el) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <style>{HERO_STYLES}</style>
      <section className="oe-hero" aria-label="Portada editorial">
        <div className="container oe-hero__grid">
          {featuredPub ? (
            <article className="oe-hero__lead">
              <div className="oe-hero__meta-top">
                <span className="oe-hero__kicker">Publicación destacada</span>
                <span className="oe-hero__code">{featuredPub.code}</span>
                <span className="tag tag--brand">{CATEGORY_LABELS[featuredPub.category]}</span>
                <span className="tag tag--data">{TOPIC_LABELS[featuredPub.topic]}</span>
              </div>

              <h1 className="oe-hero__title">{featuredPub.title}</h1>
              {featuredPub.subtitle && (
                <p className="oe-hero__subtitle">{featuredPub.subtitle}</p>
              )}
              <p className="oe-hero__summary">{featuredPub.summary}</p>

              <div className="oe-hero__byline">
                <span className="oe-hero__byline-item">
                  <strong>Por:</strong> {featuredPub.authors.join(', ')}
                </span>
                {featuredPub.advisor && (
                  <span className="oe-hero__byline-item">
                    <UserCheck size={14} aria-hidden="true" />
                    Revisión: {featuredPub.advisor}
                  </span>
                )}
                <span className="oe-hero__byline-item" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <Calendar size={14} aria-hidden="true" />
                  {formatDateEs(featuredPub.publishedAt)}
                </span>
              </div>

              <div
                className={`oe-hero__lead-footer ${featuredChart ? 'oe-hero__lead-footer--with-chart' : ''}`}
              >
                <div className="oe-hero__cta-group">
                  <button
                    type="button"
                    className="oe-hero__cta"
                    onClick={() => onOpenPublication(featuredPub)}
                  >
                    Leer publicación
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <a className="oe-hero__cta-secondary" href="#graficos">
                    Data Observatorio
                  </a>
                </div>

                {featuredChart && <MiniChartSnippet chart={featuredChart} />}
              </div>
            </article>
          ) : (
            <div className="oe-hero__lead">
              <div className="oe-hero__meta-top">
                <span className="oe-hero__kicker">Facultad de Ciencias Económicas · UNMSM</span>
              </div>
              <h1 className="oe-hero__title">
                Análisis económico riguroso, reproducible y abierto desde San Marcos
              </h1>
              <p className="oe-hero__summary">
                El Observatorio Económico FCE-UNMSM articula investigación estudiantil con
                supervisión docente sobre coyuntura macroeconómica, mercado laboral, desarrollo
                sectorial y política pública en el Perú.
              </p>
              <div className="oe-hero__cta-group">
                <a className="oe-hero__cta" href="#publicaciones">
                  Explorar publicaciones
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <a className="oe-hero__cta-secondary" href="#nosotros">
                  Conocer el Observatorio
                </a>
              </div>
            </div>
          )}

          <aside className="oe-hero__rail" aria-label="Publicaciones recientes y temas clave">
            <div className="oe-hero__rail-box">
              <div className="oe-hero__rail-header">
                <h2 className="oe-hero__rail-title">Lo nuevo</h2>
                <a className="oe-hero__rail-link" href="#publicaciones">
                  Ver archivo
                </a>
              </div>

              {railItems.length > 0 ? (
                <ol className="oe-hero__feed">
                  {railItems.map((item, idx) => (
                    <li key={item.id} className="oe-hero__feed-item">
                      <button
                        type="button"
                        className="oe-hero__feed-btn"
                        onClick={() => onOpenPublication(item)}
                      >
                        <span className="oe-hero__feed-rank" aria-hidden="true">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="oe-hero__feed-content">
                          <span className="oe-hero__feed-meta">
                            <span>{TOPIC_LABELS[item.topic]}</span>
                            <span className="oe-hero__feed-date">
                              {formatDateEs(item.publishedAt)}
                            </span>
                          </span>
                          <span className="oe-hero__feed-headline">{item.title}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="oe-hero__empty-note">
                  Aún no hay publicaciones recientes registradas en el catálogo público.
                </p>
              )}
            </div>

            <div className="oe-hero__tags-box">
              <p className="oe-hero__tags-title">
                <Hash size={13} aria-hidden="true" />
                Temas en agenda
              </p>
              <div className="oe-hero__tags">
                {TRENDING_TAGS.map((tag) => (
                  <button
                    key={tag.label}
                    type="button"
                    className="oe-hero__tag-chip"
                    onClick={() => handleTagClick(tag.topic)}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
