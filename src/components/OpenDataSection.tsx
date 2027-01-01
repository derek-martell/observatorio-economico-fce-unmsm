import { useMemo, useState } from 'react';
import {
  Code2,
  Database,
  ExternalLink,
  FolderGit2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import type { DataSourceOrg, OpenDataset } from '../types/observatory';

export interface OpenDataSectionProps {
  datasets: OpenDataset[];
  loading: boolean;
}

const ORG_FILTERS: Array<DataSourceOrg | 'ALL'> = [
  'ALL',
  'ENAHO-INEI',
  'BCRP',
  'MEF',
  'MTPE',
];

const DATA_STYLES = `
.oe-data {
  padding-block: clamp(2.5rem, 1.8rem + 2.5vw, 4rem);
  background: var(--paper, #F7F6F3);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-data__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  margin-block-end: 1.5rem;
}

.oe-data__eyebrow {
  margin: 0 0 0.3rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--data-deep, #215256);
}

.oe-data__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.15rem);
  font-weight: 700;
  line-height: 1.18;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-data__subtitle {
  margin: 0.45rem 0 0;
  font-size: 0.94rem;
  color: var(--ink-muted, #526071);
  max-inline-size: 62ch;
  text-wrap: pretty;
}

.oe-data__callout {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-inline-start: 4px solid var(--brand, #5C1422);
  border-radius: 4px;
  padding: 1rem 1.25rem;
  margin-block-end: 1.5rem;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.85rem;
  align-items: start;
}

.oe-data__callout-icon {
  color: var(--brand, #5C1422);
  margin-block-start: 0.15rem;
}

.oe-data__callout-title {
  margin: 0 0 0.25rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
}

.oe-data__callout-text {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.52;
  color: var(--ink-muted, #526071);
}

.oe-data__callout code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.8rem;
  font-weight: 600;
  background: var(--brand-tint, #F4E8EA);
  color: var(--brand-deep, #430D18);
  padding: 0.1rem 0.38rem;
  border-radius: 3px;
}

.oe-data__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-block-end: 1.25rem;
}

.oe-data__filter-btn {
  padding: 0.34rem 0.78rem;
  min-block-size: 2rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink-muted, #526071);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-data__filter-btn[aria-pressed='true'] {
  background: var(--ink, #1B2430);
  border-color: var(--ink, #1B2430);
  color: #FFFFFF;
}

.oe-data__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.15rem;
}

@media (min-width: 48rem) {
  .oe-data__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.oe-data__card {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.oe-data__card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
}

.oe-data__code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--brand, #5C1422);
}

.oe-data__org {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.18rem 0.5rem;
  border-radius: 3px;
  background: var(--data-tint, #E6F1F1);
  color: var(--data-deep, #215256);
}

.oe-data__card-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.28;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-data__card-desc {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--ink-muted, #526071);
  flex: 1 1 auto;
}

.oe-data__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.oe-data__tool-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.16rem 0.48rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 3px;
  background: var(--paper, #F7F6F3);
  color: var(--ink, #1B2430);
}

.oe-data__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.1rem;
  padding-block-start: 0.7rem;
  border-block-start: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  font-size: 0.78rem;
  color: var(--ink-subtle, #6B7785);
}

.oe-data__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.oe-data__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.oe-data__link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.82rem;
  min-block-size: 2.15rem;
  border: 1px solid var(--data, #2E6F73);
  border-radius: 4px;
  background: transparent;
  color: var(--data-deep, #215256);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}

.oe-data__link:hover {
  background: var(--data, #2E6F73);
  color: #FFFFFF;
}

.oe-data__empty {
  padding: 2rem 1.5rem;
  border: 1px dashed var(--line, rgba(27, 36, 48, 0.25));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  text-align: center;
  color: var(--ink-muted, #526071);
}
`;

export function OpenDataSection({ datasets, loading }: OpenDataSectionProps) {
  const [orgFilter, setOrgFilter] = useState<DataSourceOrg | 'ALL'>('ALL');

  const filtered = useMemo(
    () =>
      datasets.filter((d) => (orgFilter === 'ALL' ? true : d.sourceOrg === orgFilter)),
    [datasets, orgFilter],
  );

  return (
    <>
      <style>{DATA_STYLES}</style>
      <section
        id="datos-abiertos"
        className="oe-data"
        aria-labelledby="oe-data-heading"
      >
        <div className="container">
          <div className="oe-data__header">
            <div>
              <p className="oe-data__eyebrow">Ciencia abierta · Repositorio reproducible</p>
              <h2 id="oe-data-heading" className="oe-data__title">
                Datos abiertos y código replicable
              </h2>
              <p className="oe-data__subtitle">
                Scripts documentados en R, Stata, Python y Excel para procesar microdatos y series
                públicas de ENAHO-INEI, BCRP, MEF y MTPE.
              </p>
            </div>
          </div>

          <aside className="oe-data__callout" aria-label="Estándar de reproducibilidad">
            <ShieldCheck className="oe-data__callout-icon" size={20} aria-hidden="true" />
            <div>
              <p className="oe-data__callout-title">
                Estándar de reproducibilidad <code>OE-FCE-YYYY-NN</code>
              </p>
              <p className="oe-data__callout-text">
                Cada nota, reporte o gráfico semanal conserva una nomenclatura fija vinculada a su
                carpeta de código, diccionario de variables y ruta a la fuente oficial. Todos los
                paquetes se publican bajo licencia abierta (CC BY 4.0 salvo indicación específica de
                la fuente primaria).
              </p>
            </div>
          </aside>

          <div className="oe-data__filters" role="group" aria-label="Filtrar conjuntos por institución fuente">
            {ORG_FILTERS.map((org) => (
              <button
                key={org}
                type="button"
                className="oe-data__filter-btn"
                aria-pressed={orgFilter === org}
                onClick={() => setOrgFilter(org)}
              >
                {org === 'ALL' ? 'Todas las fuentes' : org}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="oe-data__empty" aria-busy="true">
              Cargando repositorio de datos abiertos...
            </div>
          ) : filtered.length === 0 ? (
            <div className="oe-data__empty">
              No hay paquetes de datos abiertos publicados para la fuente seleccionada.
            </div>
          ) : (
            <div className="oe-data__grid">
              {filtered.map((ds) => (
                <article key={ds.id} className="oe-data__card">
                  <div className="oe-data__card-top">
                    <span className="oe-data__code">{ds.code}</span>
                    <span className="oe-data__org">{ds.sourceOrg}</span>
                  </div>

                  <h3 className="oe-data__card-title">{ds.title}</h3>
                  <p className="oe-data__card-desc">{ds.description}</p>

                  <div className="oe-data__tools" aria-label="Herramientas utilizadas">
                    {ds.tools.map((tool) => (
                      <span key={tool} className="oe-data__tool-badge">
                        <Code2 size={11} aria-hidden="true" />
                        {tool}
                      </span>
                    ))}
                  </div>

                  <div className="oe-data__meta">
                    <span className="oe-data__meta-item">
                      <Database size={13} aria-hidden="true" />
                      Período: {ds.period}
                    </span>
                    <span className="oe-data__meta-item">
                      <Scale size={13} aria-hidden="true" />
                      {ds.license}
                    </span>
                    <span>{ds.updatedLabel}</span>
                  </div>

                  <div className="oe-data__links">
                    {ds.repoUrl && (
                      <a
                        className="oe-data__link"
                        href={ds.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FolderGit2 size={14} aria-hidden="true" />
                        Repositorio de scripts
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                    {ds.driveUrl && (
                      <a
                        className="oe-data__link"
                        href={ds.driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Database size={14} aria-hidden="true" />
                        Anexos y tablas
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
