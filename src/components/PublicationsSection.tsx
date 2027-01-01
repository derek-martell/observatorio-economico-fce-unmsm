import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  ArrowUpRight,
  Calendar,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  TOPIC_LABELS,
  type Publication,
  type PublicationCategory,
  type TopicId,
} from '../types/observatory';

export interface PublicationsSectionProps {
  publications: Publication[];
  activeTopic: TopicId | 'all';
  onSelectTopic: (topic: TopicId | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenPublication: (pub: Publication) => void;
  loading: boolean;
}

const CATEGORY_TABS: Array<{ id: PublicationCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'nota_coyuntura', label: CATEGORY_LABELS.nota_coyuntura },
  { id: 'reporte_sectorial', label: CATEGORY_LABELS.reporte_sectorial },
  { id: 'policy_brief', label: CATEGORY_LABELS.policy_brief },
  { id: 'documento_trabajo', label: CATEGORY_LABELS.documento_trabajo },
];

const TOPIC_PILLS: Array<{ id: TopicId | 'all'; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'macro_finanzas', label: TOPIC_LABELS.macro_finanzas },
  { id: 'mercado_laboral', label: TOPIC_LABELS.mercado_laboral },
  { id: 'sectorial_regional', label: TOPIC_LABELS.sectorial_regional },
  { id: 'politica_publica', label: TOPIC_LABELS.politica_publica },
];

const TOPIC_ACCENT: Record<TopicId, string> = {
  macro_finanzas: '#5C1422',
  mercado_laboral: '#2E6F73',
  sectorial_regional: '#1B2430',
  politica_publica: '#8A2638',
};

const PUB_STYLES = `
.oe-pub {
  padding-block: clamp(2.5rem, 1.8rem + 2.5vw, 4rem);
  background: var(--paper, #F7F6F3);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-pub__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  margin-block-end: 1.5rem;
}

.oe-pub__eyebrow {
  margin: 0 0 0.3rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand, #5C1422);
}

.oe-pub__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.15rem);
  font-weight: 700;
  line-height: 1.18;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-pub__subtitle {
  margin: 0.45rem 0 0;
  font-size: 0.94rem;
  color: var(--ink-muted, #526071);
  max-inline-size: 62ch;
  text-wrap: pretty;
}

.oe-pub__view-toggle {
  display: inline-flex;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 5px;
  background: var(--surface, #FFFFFF);
  padding: 0.2rem;
  gap: 0.2rem;
}

.oe-pub__view-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.72rem;
  min-block-size: 2rem;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-pub__view-btn[aria-pressed='true'] {
  background: var(--ink, #1B2430);
  color: #FFFFFF;
}

/* Single-row scrollable tablist */
.oe-pub__tablist {
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
  gap: 0.25rem 1.25rem;
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  margin-block-end: 1rem;
  scroll-snap-type: inline proximity;
}

.oe-pub__tablist::-webkit-scrollbar {
  display: none;
}

.oe-pub__tab {
  position: relative;
  flex: none;
  scroll-snap-align: start;
  padding-block: 0.65rem 0.75rem;
  padding-inline: 0.15rem;
  min-block-size: 2.5rem;
  border: 0;
  background: transparent;
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: color 140ms ease;
}

.oe-pub__tab:hover {
  color: var(--brand, #5C1422);
}

.oe-pub__tab[aria-selected='true'] {
  color: var(--brand, #5C1422);
}

.oe-pub__tab[aria-selected='true']::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  border-block-end: 3px solid var(--brand, #5C1422);
}

@media (forced-colors: active) {
  .oe-pub__tab[aria-selected='true']::after {
    border-block-end-color: Highlight;
  }
}

.oe-pub__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-block-end: 1.5rem;
}

.oe-pub__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.oe-pub__pill {
  padding: 0.34rem 0.72rem;
  min-block-size: 2rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 999px;
  background: var(--surface, #FFFFFF);
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}

.oe-pub__pill:hover {
  border-color: var(--brand, #5C1422);
  color: var(--brand, #5C1422);
}

.oe-pub__pill[aria-pressed='true'] {
  background: var(--brand, #5C1422);
  border-color: var(--brand, #5C1422);
  color: #FFFFFF;
}

.oe-pub__status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  color: var(--ink-muted, #526071);
  font-variant-numeric: tabular-nums;
}

.oe-pub__search-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: var(--brand-tint, #F4E8EA);
  color: var(--brand-deep, #430D18);
  font-size: 0.78rem;
  font-weight: 600;
}

.oe-pub__reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.28rem 0.65rem;
  min-block-size: 1.9rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-pub__reset-btn:hover {
  background: var(--surface-tint, #EFECE6);
}

/* Cards */
.oe-pub__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

@media (min-width: 46rem) {
  .oe-pub__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 68rem) {
  .oe-pub__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.oe-pub__card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 3px solid var(--card-accent, #5C1422);
  border-radius: 4px;
  padding: 1.25rem;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.oe-pub__card:hover {
  box-shadow: 0 6px 20px rgba(27, 36, 48, 0.06);
}

.oe-pub__card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.oe-pub__code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--ink-muted, #526071);
}

.oe-pub__card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.oe-pub__card-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.18rem;
  font-weight: 700;
  line-height: 1.28;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-pub__card-title-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.oe-pub__card-title-btn:hover {
  color: var(--brand, #5C1422);
  text-decoration: underline;
  text-underline-offset: 0.16rem;
}

.oe-pub__card-summary {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.56;
  color: var(--ink-muted, #526071);
  text-wrap: pretty;
  flex: 1 1 auto;
}

.oe-pub__card-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-block-start: 0.75rem;
  border-block-start: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  font-size: 0.78rem;
  color: var(--ink-muted, #526071);
}

.oe-pub__card-authors {
  font-weight: 600;
  color: var(--ink, #1B2430);
}

.oe-pub__card-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
}

.oe-pub__card-action {
  margin-block-start: 0.25rem;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  align-self: flex-start;
  padding: 0.42rem 0.85rem;
  min-block-size: 2.15rem;
  border: 1px solid var(--brand, #5C1422);
  border-radius: 4px;
  background: transparent;
  color: var(--brand, #5C1422);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}

.oe-pub__card-action:hover {
  background: var(--brand, #5C1422);
  color: #FFFFFF;
}

/* Responsive archive table */
.oe-pub__table-wrap {
  overflow: auto;
  max-inline-size: 100%;
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  container-type: inline-size;
}

.oe-pub__table {
  inline-size: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.86rem;
  text-align: start;
}

.oe-pub__table caption {
  padding: 0.75rem 1rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-muted, #526071);
  text-align: start;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
}

.oe-pub__table thead {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  background: var(--surface-tint, #EFECE6);
}

.oe-pub__table thead th {
  padding: 0.7rem 0.9rem;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted, #526071);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  text-wrap: balance;
  white-space: nowrap;
}

.oe-pub__table tbody th,
.oe-pub__table tbody td {
  padding: 0.85rem 0.9rem;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  vertical-align: top;
}

.oe-pub__table tbody tr:last-child th,
.oe-pub__table tbody tr:last-child td {
  border-block-end: 0;
}

.oe-pub__table tbody th {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  background: var(--surface, #FFFFFF);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--brand, #5C1422);
  white-space: nowrap;
}

.oe-pub__table tbody tr:hover td,
.oe-pub__table tbody tr:hover th {
  background: var(--paper, #F7F6F3);
}

@container (width < 680px) {
  .oe-pub__table,
  .oe-pub__table thead,
  .oe-pub__table tbody,
  .oe-pub__table tr,
  .oe-pub__table th,
  .oe-pub__table td {
    display: block;
  }

  .oe-pub__table thead {
    display: none;
  }

  .oe-pub__table tbody tr {
    margin: 0.85rem;
    border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
    border-radius: 4px;
    overflow: hidden;
  }

  .oe-pub__table tbody th {
    position: sticky;
    inset-block-start: 0;
    background: var(--surface-tint, #EFECE6);
    border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  }

  .oe-pub__table tbody td {
    padding-block: 0.55rem;
  }

  .oe-pub__table tbody td::before {
    display: block;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--ink-subtle, #6B7785);
    margin-block-end: 0.15rem;
  }

  .oe-pub__table tbody td:nth-child(2)::before { content: "Publicación"; }
  .oe-pub__table tbody td:nth-child(3)::before { content: "Serie / Eje"; }
  .oe-pub__table tbody td:nth-child(4)::before { content: "Autores y revisión"; }
  .oe-pub__table tbody td:nth-child(5)::before { content: "Fecha"; }
  .oe-pub__table tbody td:nth-child(6)::before { content: "Acción"; }
}

.oe-pub__empty {
  background: var(--surface, #FFFFFF);
  border: 1px dashed var(--line, rgba(27, 36, 48, 0.25));
  border-radius: 4px;
  padding: 2.5rem 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.oe-pub__empty-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
}

.oe-pub__empty-desc {
  margin: 0;
  font-size: 0.9rem;
  color: var(--ink-muted, #526071);
  max-inline-size: 46ch;
}

.oe-pub__skeleton-card {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.oe-pub__skel-bar {
  border-radius: 4px;
  background: linear-gradient(90deg, #EFECE6 25%, #F7F6F3 50%, #EFECE6 75%);
  background-size: 200% 100%;
  animation: oe-shimmer 1.4s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .oe-pub__skel-bar {
    animation: none;
  }
}

@keyframes oe-shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}
`;

function formatDateEs(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function PublicationsSection({
  publications,
  activeTopic,
  onSelectTopic,
  searchQuery,
  onSearchChange,
  onOpenPublication,
  loading,
}: PublicationsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PublicationCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publications.filter((pub) => {
      if (activeCategory !== 'all' && pub.category !== activeCategory) return false;
      if (activeTopic !== 'all' && pub.topic !== activeTopic) return false;
      if (!q) return true;
      const haystack = [
        pub.code,
        pub.title,
        pub.subtitle,
        pub.summary,
        pub.authors.join(' '),
        pub.advisor ?? '',
        TOPIC_LABELS[pub.topic],
        CATEGORY_LABELS[pub.category],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [publications, activeCategory, activeTopic, searchQuery]);

  const hasFilters = activeCategory !== 'all' || activeTopic !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setActiveCategory('all');
    onSelectTopic('all');
    onSearchChange('');
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = -1;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % CATEGORY_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIndex = (index - 1 + CATEGORY_TABS.length) % CATEGORY_TABS.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = CATEGORY_TABS.length - 1;

    if (nextIndex !== -1) {
      e.preventDefault();
      const target = CATEGORY_TABS[nextIndex];
      setActiveCategory(target.id);
      const btn = tabRefs.current[nextIndex];
      btn?.focus();
      btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  return (
    <>
      <style>{PUB_STYLES}</style>
      <section
        id="publicaciones"
        className="oe-pub"
        aria-labelledby="oe-pub-heading"
      >
        <div className="container">
          <div className="oe-pub__header">
            <div>
              <p className="oe-pub__eyebrow">Archivo editorial · Serie OE-FCE</p>
              <h2 id="oe-pub-heading" className="oe-pub__title">
                Publicaciones e investigación
              </h2>
              <p className="oe-pub__subtitle">
                Notas de coyuntura, reportes sectoriales, policy briefs y documentos de trabajo con
                nomenclatura fija y revisión docente previa.
              </p>
            </div>

            <div className="oe-pub__view-toggle" role="group" aria-label="Formato de visualización">
              <button
                type="button"
                className="oe-pub__view-btn"
                aria-pressed={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                Tarjetas
              </button>
              <button
                type="button"
                className="oe-pub__view-btn"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
              >
                <List size={15} aria-hidden="true" />
                Archivo
              </button>
            </div>
          </div>

          <div
            className="oe-pub__tablist"
            role="tablist"
            aria-label="Filtrar por categoría de publicación"
          >
            {CATEGORY_TABS.map((tab, idx) => {
              const selected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  className="oe-pub__tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={(e) => {
                    setActiveCategory(tab.id);
                    e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                  }}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="oe-pub__controls">
            <div className="oe-pub__pills" role="group" aria-label="Filtrar por eje temático">
              {TOPIC_PILLS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className="oe-pub__pill"
                  aria-pressed={activeTopic === topic.id}
                  onClick={() => onSelectTopic(topic.id)}
                >
                  {topic.label}
                </button>
              ))}
            </div>

            <div className="oe-pub__status" aria-live="polite">
              <span>
                {loading
                  ? 'Cargando catálogo...'
                  : `${filtered.length} ${filtered.length === 1 ? 'publicación' : 'publicaciones'}`}
              </span>
              {searchQuery.trim() && (
                <span className="oe-pub__search-chip">
                  <Search size={12} aria-hidden="true" />
                  “{searchQuery.trim()}”
                </span>
              )}
              {hasFilters && (
                <button type="button" className="oe-pub__reset-btn" onClick={resetFilters}>
                  <RotateCcw size={12} aria-hidden="true" />
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="oe-pub__grid" aria-busy="true" aria-label="Cargando publicaciones">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="oe-pub__skeleton-card">
                  <div className="oe-pub__skel-bar" style={{ blockSize: '1rem', inlineSize: '42%' }} />
                  <div className="oe-pub__skel-bar" style={{ blockSize: '1.6rem', inlineSize: '90%' }} />
                  <div className="oe-pub__skel-bar" style={{ blockSize: '4rem', inlineSize: '100%' }} />
                  <div className="oe-pub__skel-bar" style={{ blockSize: '1rem', inlineSize: '60%' }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="oe-pub__empty">
              <h3 className="oe-pub__empty-title">No se encontraron publicaciones</h3>
              <p className="oe-pub__empty-desc">
                {hasFilters
                  ? 'Ninguna publicación coincide con los filtros o el término de búsqueda actual.'
                  : 'El archivo público aún no cuenta con publicaciones visibles.'}
              </p>
              {hasFilters && (
                <button type="button" className="oe-pub__reset-btn" onClick={resetFilters}>
                  <RotateCcw size={13} aria-hidden="true" />
                  Restablecer filtros
                </button>
              )}
            </div>
          ) : viewMode === 'cards' ? (
            <div className="oe-pub__grid">
              {filtered.map((pub) => (
                <article
                  key={pub.id}
                  className="oe-pub__card"
                  style={{ '--card-accent': TOPIC_ACCENT[pub.topic] } as CSSProperties}
                >
                  <div className="oe-pub__card-top">
                    <span className="oe-pub__code">{pub.code}</span>
                    <span className="tag tag--brand">{CATEGORY_LABELS[pub.category]}</span>
                  </div>

                  <div className="oe-pub__card-tags">
                    <span className="tag tag--data">{TOPIC_LABELS[pub.topic]}</span>
                  </div>

                  <h3 className="oe-pub__card-title">
                    <button
                      type="button"
                      className="oe-pub__card-title-btn"
                      onClick={() => onOpenPublication(pub)}
                    >
                      {pub.title}
                    </button>
                  </h3>

                  <p className="oe-pub__card-summary">{pub.summary}</p>

                  <div className="oe-pub__card-meta">
                    <span className="oe-pub__card-authors">{pub.authors.join(', ')}</span>
                    <div className="oe-pub__card-meta-row">
                      {pub.advisor && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                          <UserCheck size={13} aria-hidden="true" />
                          {pub.advisor}
                        </span>
                      )}
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.28rem',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        <Calendar size={13} aria-hidden="true" />
                        {formatDateEs(pub.publishedAt)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="oe-pub__card-action"
                    onClick={() => onOpenPublication(pub)}
                  >
                    Leer análisis
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="oe-archive-caption"
              className="oe-pub__table-wrap"
            >
              <table className="oe-pub__table">
                <caption id="oe-archive-caption">
                  Catálogo tabular de publicaciones con nomenclatura fija OE-FCE-YYYY-NN
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Código</th>
                    <th scope="col">Publicación</th>
                    <th scope="col">Serie / Eje</th>
                    <th scope="col">Autores y revisión</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((pub) => (
                    <tr key={pub.id}>
                      <th scope="row">{pub.code}</th>
                      <td>
                        <strong
                          style={{
                            display: 'block',
                            fontFamily: "'Source Serif 4', Georgia, serif",
                            fontSize: '0.96rem',
                            color: 'var(--ink, #1B2430)',
                            marginBlockEnd: '0.2rem',
                          }}
                        >
                          {pub.title}
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted, #526071)' }}>
                          {pub.summary}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', alignItems: 'flex-start' }}>
                          <span className="tag tag--brand">{CATEGORY_LABELS[pub.category]}</span>
                          <span className="tag tag--data">{TOPIC_LABELS[pub.topic]}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ display: 'block', fontWeight: 600, color: 'var(--ink, #1B2430)' }}>
                          {pub.authors.join(', ')}
                        </span>
                        {pub.advisor && (
                          <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-muted, #526071)' }}>
                            Revisión: {pub.advisor}
                          </span>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                        {formatDateEs(pub.publishedAt)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="oe-pub__card-action"
                          style={{ marginBlockStart: 0 }}
                          onClick={() => onOpenPublication(pub)}
                        >
                          Leer análisis
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
