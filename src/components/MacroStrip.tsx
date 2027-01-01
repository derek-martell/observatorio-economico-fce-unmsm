import { Info } from 'lucide-react';
import { MACRO_SNAPSHOT } from '../lib/pilotData';

const MACRO_STYLES = `
.oe-macro {
  background: var(--surface, #FFFFFF);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  padding-block: 1.25rem;
}

.oe-macro__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 1rem;
  margin-block-end: 0.9rem;
}

.oe-macro__heading {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted, #526071);
}

.oe-macro__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

@media (min-width: 36rem) {
  .oe-macro__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 62rem) {
  .oe-macro__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.oe-macro__card {
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-inline-start: 3px solid var(--data, #2E6F73);
  border-radius: 4px;
  padding: 0.85rem 1rem;
  background: var(--paper, #F7F6F3);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.oe-macro__card-label {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-muted, #526071);
  line-height: 1.3;
}

.oe-macro__value-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.6rem;
}

.oe-macro__value {
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.4rem, 1.15rem + 0.8vw, 1.8rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  color: var(--ink, #1B2430);
}

.oe-macro__delta {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  padding: 0.14rem 0.42rem;
  border-radius: 3px;
  background: var(--data-tint, #E6F1F1);
  color: var(--data-deep, #215256);
}

.oe-macro__meta {
  margin: 0;
  font-size: 0.74rem;
  color: var(--ink-subtle, #6B7785);
  line-height: 1.35;
}

.oe-macro__note {
  margin: 0.85rem 0 0;
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-size: 0.76rem;
  line-height: 1.45;
  color: var(--ink-subtle, #6B7785);
  font-style: italic;
}
`;

export function MacroStrip() {
  return (
    <>
      <style>{MACRO_STYLES}</style>
      <section className="oe-macro" aria-labelledby="oe-macro-heading">
        <div className="container">
          <div className="oe-macro__head">
            <h2 id="oe-macro-heading" className="oe-macro__heading">
              Indicadores clave de referencia · Perú
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--ink-subtle, #6B7785)' }}>
              Fuentes oficiales: BCRP · INEI / ENAHO · MEF
            </span>
          </div>

          <div className="oe-macro__grid">
            {MACRO_SNAPSHOT.map((item) => (
              <article key={item.label} className="oe-macro__card" title={item.note}>
                <p className="oe-macro__card-label">{item.label}</p>
                <div className="oe-macro__value-row">
                  <span className="oe-macro__value">{item.value}</span>
                  <span className="oe-macro__delta">{item.delta}</span>
                </div>
                <p className="oe-macro__meta">
                  {item.period} · {item.source}
                </p>
              </article>
            ))}
          </div>

          <p className="oe-macro__note">
            <Info size={14} aria-hidden="true" style={{ flex: 'none', marginBlockStart: '0.12rem' }} />
            <span>
              Cifras ilustrativas de referencia correspondientes al piloto editorial. Verifique las
              series vigentes directamente en los portales oficiales del BCRP, INEI y MEF antes de
              su uso académico o de política pública.
            </span>
          </p>
        </div>
      </section>
    </>
  );
}
