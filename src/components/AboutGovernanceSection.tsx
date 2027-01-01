import {
  Archive,
  BookOpenCheck,
  Compass,
  FileCode2,
  PenLine,
  Users,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Idea y pauta',
    desc: 'Definición de la pregunta de coyuntura o política pública, alcance y fuentes primarias verificables.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Datos y código',
    desc: 'Procesamiento en R, Stata o Python con diccionario de variables y trazabilidad desde la fuente oficial.',
    icon: FileCode2,
  },
  {
    step: '03',
    title: 'Revisión docente (5 días)',
    desc: 'Control metodológico, contraste de supuestos e interpretación económica a cargo de un profesor asesor.',
    icon: BookOpenCheck,
  },
  {
    step: '04',
    title: 'Edición y diagramación',
    desc: 'Estandarización de redacción ejecutiva, gráficos vectoriales y ficha de citación académica.',
    icon: PenLine,
  },
  {
    step: '05',
    title: 'Publicación y archivo',
    desc: 'Difusión en el portal con código fijo OE-FCE-YYYY-NN, copia de respaldo y enlace al repositorio abierto.',
    icon: Archive,
  },
] as const;

const GOVERNANCE_ROLES = [
  {
    role: 'Director docente',
    scope: 'Lineamientos académicos, respaldo institucional y arbitraje de casos editoriales.',
  },
  {
    role: 'Líder estudiantil general',
    scope: 'Coordinación de calendario editorial, entregas semanales e integración entre áreas.',
  },
  {
    role: 'Coordinadores de área',
    scope: 'Supervisión técnica por eje temático (Macro, Laboral, Sectorial y Política Pública).',
  },
  {
    role: 'Edición y comunicaciones',
    scope: 'Cuidado de estilo, visualización de datos, difusión en boletín y relación con prensa.',
  },
] as const;

const OUTPUT_TARGETS = [
  { label: 'Gráficos de la Semana', count: 32, unit: 'al año', max: 32, color: '#2E6F73' },
  { label: 'Notas de coyuntura', count: 16, unit: 'al año', max: 32, color: '#5C1422' },
  { label: 'Reportes sectoriales', count: 8, unit: 'al año', max: 32, color: '#1B2430' },
  { label: 'Policy briefs', count: 4, unit: 'al año', max: 32, color: '#8A2638' },
] as const;

const ABOUT_STYLES = `
.oe-about {
  padding-block: clamp(2.5rem, 1.8rem + 2.5vw, 4rem);
  background: var(--paper, #F7F6F3);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-about__eyebrow {
  margin: 0 0 0.3rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand, #5C1422);
}

.oe-about__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.15rem);
  font-weight: 700;
  line-height: 1.18;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-about__mission {
  margin: 0.75rem 0 2rem;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.02rem, 0.95rem + 0.35vw, 1.2rem);
  line-height: 1.58;
  color: var(--ink-muted, #526071);
  max-inline-size: 68ch;
  text-wrap: pretty;
}

.oe-about__subhead {
  margin: 0 0 1rem;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
}

/* 5-step workflow */
.oe-about__workflow {
  list-style: none;
  margin: 0 0 2.25rem;
  padding: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.9rem;
}

@media (min-width: 40rem) {
  .oe-about__workflow {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 68rem) {
  .oe-about__workflow {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

.oe-about__step {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 3px solid var(--brand, #5C1422);
  border-radius: 4px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.oe-about__step-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--brand, #5C1422);
}

.oe-about__step-num {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.oe-about__step-title {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
  line-height: 1.25;
}

.oe-about__step-desc {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.48;
  color: var(--ink-muted, #526071);
}

/* Governance + output grid */
.oe-about__split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  margin-block-end: 1.75rem;
}

@media (min-width: 56rem) {
  .oe-about__split {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 1.5rem;
  }
}

.oe-about__panel {
  background: var(--surface, #FFFFFF);
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  padding: 1.35rem;
}

.oe-about__roles {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 34rem) {
  .oe-about__roles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.oe-about__role-item {
  padding: 0.8rem 0.9rem;
  background: var(--paper, #F7F6F3);
  border-radius: 4px;
  border-inline-start: 3px solid var(--ink, #1B2430);
}

.oe-about__role-name {
  margin: 0 0 0.25rem;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--ink, #1B2430);
}

.oe-about__role-desc {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--ink-muted, #526071);
}

.oe-about__bars {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.oe-about__bar-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  margin-block-end: 0.35rem;
  font-size: 0.86rem;
}

.oe-about__bar-label {
  font-weight: 600;
  color: var(--ink, #1B2430);
}

.oe-about__bar-val {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.82rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ink-muted, #526071);
}

.oe-about__bar-track {
  inline-size: 100%;
  block-size: 0.62rem;
  background: var(--surface-tint, #EFECE6);
  border-radius: 999px;
  overflow: hidden;
}

.oe-about__bar-fill {
  block-size: 100%;
  border-radius: 999px;
}

/* Distinction callout: Pensamiento Crítico */
.oe-about__journal {
  background: var(--ink, #1B2430);
  color: #F7F6F3;
  border-inline-start: 5px solid var(--brand, #5C1422);
  border-radius: 4px;
  padding: 1.3rem 1.5rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem 1.5rem;
  align-items: center;
}

@media (min-width: 50rem) {
  .oe-about__journal {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}

.oe-about__journal-kicker {
  margin: 0 0 0.25rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #E6F1F1;
}

.oe-about__journal-title {
  margin: 0 0 0.35rem;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
}

.oe-about__journal-text {
  margin: 0;
  font-size: 0.87rem;
  line-height: 1.52;
  color: rgba(247, 246, 243, 0.86);
  max-inline-size: 64ch;
}

.oe-about__journal-badge {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.76rem;
  font-weight: 700;
  padding: 0.55rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 4px;
  color: #FFFFFF;
  white-space: nowrap;
  justify-self: start;
}
`;

export function AboutGovernanceSection() {
  return (
    <>
      <style>{ABOUT_STYLES}</style>
      <section
        id="nosotros"
        className="oe-about"
        aria-labelledby="oe-about-heading"
      >
        <div className="container">
          <p className="oe-about__eyebrow">Nosotros y gobernanza editorial</p>
          <h2 id="oe-about-heading" className="oe-about__title">
            Rigurosidad académica con alcance público desde la FCE-UNMSM
          </h2>
          <p className="oe-about__mission">
            El Observatorio Económico es una iniciativa editorial y de análisis aplicado de la
            Facultad de Ciencias Económicas de la Universidad Nacional Mayor de San Marcos. Forma
            equipos estudiantiles bajo revisión docente para producir evidencia oportuna,
            reproducible y útil para el debate económico nacional.
          </p>

          <h3 className="oe-about__subhead">Flujo editorial en 5 etapas</h3>
          <ol className="oe-about__workflow">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.step} className="oe-about__step">
                  <div className="oe-about__step-top">
                    <span className="oe-about__step-num">{item.step}</span>
                    <Icon size={17} aria-hidden="true" />
                  </div>
                  <h4 className="oe-about__step-title">{item.title}</h4>
                  <p className="oe-about__step-desc">{item.desc}</p>
                </li>
              );
            })}
          </ol>

          <div className="oe-about__split">
            <div className="oe-about__panel">
              <h3 className="oe-about__subhead" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Users size={18} aria-hidden="true" />
                Gobernanza mínima viable
              </h3>
              <ul className="oe-about__roles">
                {GOVERNANCE_ROLES.map((item) => (
                  <li key={item.role} className="oe-about__role-item">
                    <h4 className="oe-about__role-name">{item.role}</h4>
                    <p className="oe-about__role-desc">{item.scope}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="oe-about__panel">
              <h3 className="oe-about__subhead">Meta anual sostenible de publicación</h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: 'var(--ink-muted, #526071)' }}>
                Cadencia realista dimensionada para sostener revisión docente y reproducibilidad
                durante todo el calendario académico.
              </p>
              <div className="oe-about__bars">
                {OUTPUT_TARGETS.map((item) => (
                  <div key={item.label}>
                    <div className="oe-about__bar-head">
                      <span className="oe-about__bar-label">{item.label}</span>
                      <span className="oe-about__bar-val">
                        {item.count} {item.unit}
                      </span>
                    </div>
                    <div
                      className="oe-about__bar-track"
                      role="progressbar"
                      aria-label={`${item.label}: ${item.count} ${item.unit}`}
                      aria-valuenow={item.count}
                      aria-valuemin={0}
                      aria-valuemax={item.max}
                    >
                      <div
                        className="oe-about__bar-fill"
                        style={{
                          inlineSize: `${(item.count / item.max) * 100}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="oe-about__journal" aria-label="Diferencia con la revista Pensamiento Crítico">
            <div>
              <p className="oe-about__journal-kicker">Complementariedad editorial en la FCE</p>
              <h3 className="oe-about__journal-title">
                Diferencia frente a la revista Pensamiento Crítico
              </h3>
              <p className="oe-about__journal-text">
                El Observatorio Económico no sustituye a la revista académica arbitrada{' '}
                <strong>Pensamiento Crítico</strong> (ISSN 1728-502X, publicación semestral desde
                2002). Mientras la revista prioriza artículos de investigación científica sometidos
                a arbitraje externo por pares, el Observatorio publica análisis ágil de coyuntura,
                visualización de datos y policy briefs con código replicable.
              </p>
            </div>
            <div className="oe-about__journal-badge">ISSN 1728-502X · Desde 2002</div>
          </aside>
        </div>
      </section>
    </>
  );
}
