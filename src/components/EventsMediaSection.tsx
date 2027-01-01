import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Newspaper,
  Quote,
  User,
} from 'lucide-react';
import {
  EVENT_KIND_LABELS,
  type EventKind,
  type ObservatoryEvent,
} from '../types/observatory';

export interface EventsMediaSectionProps {
  events: ObservatoryEvent[];
  loading: boolean;
}

const FILTER_TABS: Array<{ id: EventKind | 'all'; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'evento', label: 'Eventos' },
  { id: 'seminario', label: 'Seminarios' },
  { id: 'prensa', label: 'Prensa' },
];

const EVENTS_STYLES = `
.oe-events {
  padding-block: clamp(2.5rem, 1.8rem + 2.5vw, 4rem);
  background: var(--surface, #FFFFFF);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-events__eyebrow {
  margin: 0 0 0.3rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand, #5C1422);
}

.oe-events__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.15rem);
  font-weight: 700;
  line-height: 1.18;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-events__subtitle {
  margin: 0.45rem 0 1.35rem;
  font-size: 0.94rem;
  color: var(--ink-muted, #526071);
  max-inline-size: 62ch;
}

.oe-events__tablist {
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
  gap: 0.25rem 1.35rem;
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  margin-block-end: 1.5rem;
}

.oe-events__tablist::-webkit-scrollbar {
  display: none;
}

.oe-events__tab {
  position: relative;
  flex: none;
  padding-block: 0.6rem 0.7rem;
  padding-inline: 0.15rem;
  min-block-size: 2.4rem;
  border: 0;
  background: transparent;
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.oe-events__tab[aria-selected='true'] {
  color: var(--brand, #5C1422);
}

.oe-events__tab[aria-selected='true']::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  border-block-end: 3px solid var(--brand, #5C1422);
}

@media (forced-colors: active) {
  .oe-events__tab[aria-selected='true']::after {
    border-block-end-color: Highlight;
  }
}

.oe-events__subhead {
  margin: 0 0 1rem;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.oe-events__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.1rem;
  margin-block-end: 2rem;
}

@media (min-width: 48rem) {
  .oe-events__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.oe-events__card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.9rem;
  background: var(--paper, #F7F6F3);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  padding: 1.15rem;
}

@media (min-width: 28rem) {
  .oe-events__card {
    grid-template-columns: 5.5rem minmax(0, 1fr);
    align-items: start;
  }
}

.oe-events__date-badge {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 3px solid var(--brand, #5C1422);
  border-radius: 4px;
  padding: 0.55rem 0.5rem;
  text-align: center;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
  color: var(--ink, #1B2430);
}

.oe-events__card-body {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-inline-size: 0;
}

.oe-events__card-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.28;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-events__card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  font-size: 0.8rem;
  color: var(--ink-muted, #526071);
}

.oe-events__card-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.oe-events__card-summary {
  margin: 0;
  font-size: 0.87rem;
  line-height: 1.52;
  color: var(--ink-muted, #526071);
  text-wrap: pretty;
}

.oe-events__link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  align-self: flex-start;
  margin-block-start: 0.25rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--brand, #5C1422);
  text-decoration: none;
}

.oe-events__link:hover {
  text-decoration: underline;
  text-underline-offset: 0.18rem;
}

/* Pull-quote press strip */
.oe-media__strip {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.15rem;
}

@media (min-width: 48rem) {
  .oe-media__strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.oe-media__quote-card {
  background: var(--brand-tint, #F4E8EA);
  border-inline-start: 4px solid var(--brand, #5C1422);
  border-radius: 0 4px 4px 0;
  padding: 1.3rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.oe-media__quote-mark {
  color: var(--brand, #5C1422);
  opacity: 0.75;
}

.oe-media__quote-text {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1rem, 0.94rem + 0.3vw, 1.14rem);
  font-weight: 600;
  font-style: italic;
  line-height: 1.48;
  color: var(--ink, #1B2430);
  text-wrap: pretty;
}

.oe-media__attr {
  margin-block-start: auto;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
  font-size: 0.8rem;
  color: var(--ink-muted, #526071);
  border-block-start: 1px solid rgba(92, 20, 34, 0.16);
  padding-block-start: 0.65rem;
}

.oe-media__outlet {
  font-weight: 700;
  color: var(--brand-deep, #430D18);
}

.oe-events__empty {
  padding: 2rem 1.5rem;
  border: 1px dashed var(--line, rgba(27, 36, 48, 0.25));
  border-radius: 4px;
  background: var(--paper, #F7F6F3);
  text-align: center;
  color: var(--ink-muted, #526071);
}
`;

export function EventsMediaSection({ events, loading }: EventsMediaSectionProps) {
  const [activeKind, setActiveKind] = useState<EventKind | 'all'>('all');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const { agendaItems, pressItems } = useMemo(() => {
    const filtered = events.filter((e) =>
      activeKind === 'all' ? true : e.kind === activeKind,
    );
    return {
      agendaItems: filtered.filter((e) => e.kind === 'evento' || e.kind === 'seminario'),
      pressItems: filtered.filter((e) => e.kind === 'prensa'),
    };
  }, [events, activeKind]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (index + 1) % FILTER_TABS.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = FILTER_TABS.length - 1;

    if (next !== -1) {
      e.preventDefault();
      setActiveKind(FILTER_TABS[next].id);
      const btn = tabRefs.current[next];
      btn?.focus();
      btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  return (
    <>
      <style>{EVENTS_STYLES}</style>
      <section
        id="eventos-medios"
        className="oe-events"
        aria-labelledby="oe-events-heading"
      >
        <div className="container">
          <p className="oe-events__eyebrow">Agenda académica y presencia pública</p>
          <h2 id="oe-events-heading" className="oe-events__title">
            Eventos, seminarios y presencia en medios
          </h2>
          <p className="oe-events__subtitle">
            Actividades de discusión económica en la Facultad de Ciencias Económicas e
            intervenciones de investigadores en prensa nacional y especializada.
          </p>

          <div
            className="oe-events__tablist"
            role="tablist"
            aria-label="Filtrar agenda y prensa"
          >
            {FILTER_TABS.map((tab, idx) => {
              const selected = activeKind === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  className="oe-events__tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveKind(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="oe-events__empty" aria-busy="true">
              Cargando eventos y apariciones en medios...
            </div>
          ) : agendaItems.length === 0 && pressItems.length === 0 ? (
            <div className="oe-events__empty">
              No hay registros publicados en esta categoría por el momento.
            </div>
          ) : (
            <>
              {agendaItems.length > 0 && (
                <div>
                  <h3 className="oe-events__subhead">
                    <Calendar size={18} aria-hidden="true" />
                    Eventos y seminarios
                  </h3>
                  <div className="oe-events__grid">
                    {agendaItems.map((item) => (
                      <article key={item.id} className="oe-events__card">
                        <div className="oe-events__date-badge">{item.date}</div>
                        <div className="oe-events__card-body">
                          <span className="tag tag--brand" style={{ alignSelf: 'flex-start' }}>
                            {EVENT_KIND_LABELS[item.kind]}
                          </span>
                          <h4 className="oe-events__card-title">{item.title}</h4>
                          <div className="oe-events__card-meta">
                            <span className="oe-events__card-meta-item">
                              <Clock size={13} aria-hidden="true" />
                              {item.timeOrOutlet}
                            </span>
                            <span className="oe-events__card-meta-item">
                              <User size={13} aria-hidden="true" />
                              {item.speakerOrAuthor}
                            </span>
                          </div>
                          <p className="oe-events__card-summary">{item.summary}</p>
                          {item.externalUrl && (
                            <a
                              className="oe-events__link"
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Más información
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {pressItems.length > 0 && (
                <div>
                  <h3 className="oe-events__subhead">
                    <Newspaper size={18} aria-hidden="true" />
                    En los medios
                  </h3>
                  <div className="oe-media__strip">
                    {pressItems.map((item) => (
                      <blockquote key={item.id} className="oe-media__quote-card">
                        <Quote className="oe-media__quote-mark" size={22} aria-hidden="true" />
                        <p className="oe-media__quote-text">
                          “{item.quote || item.summary}”
                        </p>
                        <footer className="oe-media__attr">
                          <span>
                            <strong style={{ color: 'var(--ink, #1B2430)' }}>
                              {item.speakerOrAuthor}
                            </strong>
                            {' · '}
                            <span className="oe-media__outlet">{item.timeOrOutlet}</span>
                            {' · '}
                            <span>{item.date}</span>
                          </span>
                          {item.externalUrl && (
                            <a
                              className="oe-events__link"
                              href={item.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Ver nota
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          )}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
