import { ShieldCheck } from 'lucide-react';

export interface FooterProps {
  onOpenAdmin: () => void;
}

const FOOTER_STYLES = `
.oe-footer {
  background: var(--ink, #1B2430);
  color: #E8ECF0;
  border-block-start: 4px solid var(--brand, #5C1422);
  padding-block: clamp(2.5rem, 2rem + 1.8vw, 3.5rem) 1.5rem;
}

.oe-footer__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  padding-block-end: 2rem;
  border-block-end: 1px solid rgba(255, 255, 255, 0.14);
}

@media (min-width: 44rem) {
  .oe-footer__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 64rem) {
  .oe-footer__grid {
    grid-template-columns: minmax(0, 1.8fr) repeat(3, minmax(0, 1fr));
  }
}

.oe-footer__brand {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.oe-footer__brand-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.oe-footer__brand-title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
  line-height: 1.2;
}

.oe-footer__brand-sub {
  margin: 0.1rem 0 0;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
}

.oe-footer__address {
  margin: 0;
  font-size: 0.84rem;
  font-style: normal;
  line-height: 1.58;
  color: rgba(247, 246, 243, 0.78);
  max-inline-size: 38ch;
}

.oe-footer__col-title {
  margin: 0 0 0.75rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.68);
}

.oe-footer__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.48rem;
}

.oe-footer__list a {
  color: rgba(247, 246, 243, 0.88);
  text-decoration: none;
  font-size: 0.86rem;
  transition: color 140ms ease;
}

.oe-footer__list a:hover {
  color: #FFFFFF;
  text-decoration: underline;
  text-underline-offset: 0.2rem;
}

.oe-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  padding-block-start: 1.25rem;
}

.oe-footer__disclaimer {
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.5;
  color: rgba(247, 246, 243, 0.68);
  max-inline-size: 68ch;
}

.oe-footer__admin-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.42rem 0.85rem;
  min-block-size: 2.1rem;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(247, 246, 243, 0.9);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.oe-footer__admin-btn:hover {
  background: var(--brand, #5C1422);
  border-color: var(--brand-soft, #8A2638);
  color: #FFFFFF;
}
`;

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <>
      <style>{FOOTER_STYLES}</style>
      <footer className="oe-footer">
        <div className="container">
          <div className="oe-footer__grid">
            <div className="oe-footer__brand">
              <div className="oe-footer__brand-head">
                <svg
                  width="38"
                  height="38"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  style={{ flex: 'none' }}
                >
                  <rect width="48" height="48" rx="6" fill="#5C1422" />
                  <path
                    d="M17.2 14.5C12.9 14.5 10.2 18.2 10.2 24C10.2 29.8 12.9 33.5 17.2 33.5C21.5 33.5 24.2 29.8 24.2 24C24.2 18.2 21.5 14.5 17.2 14.5ZM17.2 30.2C14.9 30.2 13.7 27.9 13.7 24C13.7 20.1 14.9 17.8 17.2 17.8C19.5 17.8 20.7 20.1 20.7 24C20.7 27.9 19.5 30.2 17.2 30.2Z"
                    fill="#FFFFFF"
                  />
                  <path
                    d="M27.3 15V33H37.8V29.8H30.7V25.3H36.6V22.2H30.7V18.2H37.5V15H27.3Z"
                    fill="#F4E8EA"
                  />
                  <rect x="10" y="36.5" width="28" height="1.5" fill="#2E6F73" />
                </svg>
                <div>
                  <p className="oe-footer__brand-title">Observatorio Económico</p>
                  <p className="oe-footer__brand-sub">FCE · UNMSM</p>
                </div>
              </div>
              <address className="oe-footer__address">
                Facultad de Ciencias Económicas
                <br />
                Universidad Nacional Mayor de San Marcos
                <br />
                Ciudad Universitaria, Av. Carlos Germán Amezaga 375
                <br />
                Lima 15081, Perú
              </address>
            </div>

            <div>
              <h2 className="oe-footer__col-title">Secciones</h2>
              <ul className="oe-footer__list">
                <li><a href="#publicaciones">Publicaciones</a></li>
                <li><a href="#graficos">Data Observatorio</a></li>
                <li><a href="#datos-abiertos">Datos abiertos</a></li>
                <li><a href="#eventos-medios">Eventos y medios</a></li>
              </ul>
            </div>

            <div>
              <h2 className="oe-footer__col-title">Institucional</h2>
              <ul className="oe-footer__list">
                <li><a href="#nosotros">Misión y gobernanza</a></li>
                <li><a href="#nosotros">Flujo editorial</a></li>
                <li><a href="#boletin">Boletín y contacto</a></li>
                <li>
                  <a
                    href="https://economia.unmsm.edu.pe/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Portal FCE-UNMSM
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="oe-footer__col-title">Fuentes y referentes</h2>
              <ul className="oe-footer__list">
                <li>
                  <a href="https://estadisticas.bcrp.gob.pe/" target="_blank" rel="noopener noreferrer">
                    BCRP — Series Estadísticas
                  </a>
                </li>
                <li>
                  <a href="https://www.gob.pe/inei" target="_blank" rel="noopener noreferrer">
                    INEI — Indicadores Nacionales
                  </a>
                </li>
                <li>
                  <a
                    href="https://proyectos.inei.gob.pe/microdatos/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ENAHO — Microdatos INEI
                  </a>
                </li>
                <li>
                  <a
                    href="https://revistasinvestigacion.unmsm.edu.pe/index.php/econo"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Revista Pensamiento Crítico
                  </a>
                </li>
                <li>
                  <a href="https://ciup.up.edu.pe/" target="_blank" rel="noopener noreferrer">
                    CIUP (Referente académico)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="oe-footer__bottom">
            <p className="oe-footer__disclaimer">
              © {new Date().getFullYear()} Observatorio Económico · Facultad de Ciencias Económicas
              de la UNMSM. Las opiniones expresadas en cada publicación pertenecen exclusivamente a
              sus autores y no representan necesariamente la postura oficial de la Universidad.
              Contenidos bajo licencia CC BY 4.0 salvo indicación en contrario.
            </p>
            <button
              type="button"
              className="oe-footer__admin-btn"
              onClick={onOpenAdmin}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              Panel Editorial
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
