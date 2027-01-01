import { useEffect, useRef, type FormEvent } from 'react';
import {
  LogIn,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { installDialogLightDismiss } from '../lib/formA11y';
import { TOPIC_LABELS, type TopicId } from '../types/observatory';

export interface HeaderProps {
  activeTopic: TopicId | 'all';
  onSelectTopic: (topic: TopicId | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  user: User | null;
  isEditor: boolean;
  onOpenAdmin: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const SECTION_LINKS = [
  { href: '#publicaciones', label: 'Publicaciones' },
  { href: '#graficos', label: 'Data Observatorio' },
  { href: '#datos-abiertos', label: 'Datos abiertos' },
  { href: '#eventos-medios', label: 'Eventos y medios' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#boletin', label: 'Boletín' },
] as const;

const TOPIC_OPTIONS: Array<{ id: TopicId | 'all'; label: string }> = [
  { id: 'all', label: 'Todos los ejes' },
  { id: 'macro_finanzas', label: TOPIC_LABELS.macro_finanzas },
  { id: 'mercado_laboral', label: TOPIC_LABELS.mercado_laboral },
  { id: 'sectorial_regional', label: TOPIC_LABELS.sectorial_regional },
  { id: 'politica_publica', label: TOPIC_LABELS.politica_publica },
];

const HEADER_STYLES = `
.oe-header {
  background: var(--surface, #FFFFFF);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  position: relative;
  z-index: 30;
}

.oe-header__topbar {
  background: var(--brand, #5C1422);
  color: #FBF8F8;
  font-size: 0.78rem;
  line-height: 1.4;
}

.oe-header__topbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding-block: 0.48rem;
}

.oe-header__inst {
  margin: 0;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: rgba(255, 255, 255, 0.94);
}

.oe-header__inst-sep {
  opacity: 0.55;
  margin-inline: 0.4rem;
}

.oe-header__top-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.9rem;
}

.oe-header__quick-links {
  display: none;
  align-items: center;
  gap: 0.85rem;
}

@media (min-width: 56rem) {
  .oe-header__quick-links {
    display: inline-flex;
  }
}

.oe-header__quick-links a {
  color: rgba(255, 255, 255, 0.86);
  text-decoration: none;
  font-weight: 500;
  transition: color 140ms ease;
}

.oe-header__quick-links a:hover {
  color: #FFFFFF;
  text-decoration: underline;
  text-underline-offset: 0.2rem;
}

.oe-header__top-divider {
  display: none;
  inline-size: 1px;
  block-size: 0.9rem;
  background: rgba(255, 255, 255, 0.28);
}

@media (min-width: 56rem) {
  .oe-header__top-divider {
    display: inline-block;
  }
}

.oe-header__auth-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.oe-header__top-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  min-block-size: 1.75rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #FFFFFF;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.oe-header__top-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.55);
}

.oe-header__top-btn--solid {
  background: #FFFFFF;
  color: var(--brand-deep, #430D18);
  border-color: #FFFFFF;
}

.oe-header__top-btn--solid:hover {
  background: var(--brand-tint, #F4E8EA);
  border-color: var(--brand-tint, #F4E8EA);
}

.oe-header__user-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  max-inline-size: 11rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.75rem;
  font-weight: 500;
}

.oe-header__masthead {
  padding-block: 1rem;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
}

.oe-header__masthead-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem 1.25rem;
}

.oe-header__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  text-decoration: none;
  color: var(--ink, #1B2430);
  min-inline-size: 0;
}

.oe-header__brand:hover .oe-header__brand-title {
  color: var(--brand, #5C1422);
}

.oe-header__monogram {
  flex: none;
  inline-size: 2.75rem;
  block-size: 2.75rem;
}

.oe-header__brand-text {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
}

.oe-header__brand-title {
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.15rem, 0.95rem + 0.8vw, 1.55rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.015em;
  color: var(--ink, #1B2430);
  transition: color 140ms ease;
}

.oe-header__brand-sub {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--brand, #5C1422);
  margin-block-start: 0.2rem;
}

.oe-header__tools {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex: 1 1 15rem;
  max-inline-size: 26rem;
  justify-content: flex-end;
}

.oe-header__search {
  position: relative;
  display: flex;
  align-items: center;
  inline-size: 100%;
}

.oe-header__search-icon {
  position: absolute;
  inset-inline-start: 0.75rem;
  color: var(--ink-subtle, #6B7785);
  pointer-events: none;
}

.oe-header__search-input {
  inline-size: 100%;
  min-block-size: 2.5rem;
  padding-block: 0.45rem;
  padding-inline: 2.35rem 2.2rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 6px;
  background: var(--paper, #F7F6F3);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.875rem;
  line-height: 1.4;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.oe-header__search-input::placeholder {
  color: var(--ink-subtle, #6B7785);
}

.oe-header__search-input:focus {
  background: var(--surface, #FFFFFF);
  border-color: var(--brand, #5C1422);
}

.oe-header__search-clear {
  position: absolute;
  inset-inline-end: 0.35rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 1.85rem;
  block-size: 1.85rem;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--ink-muted, #526071);
  cursor: pointer;
}

.oe-header__search-clear:hover {
  background: var(--surface-tint, #EFECE6);
  color: var(--ink, #1B2430);
}

.oe-header__menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-block-size: 2.5rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 6px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  flex: none;
}

.oe-header__menu-btn:hover {
  background: var(--surface-tint, #EFECE6);
}

@media (min-width: 62rem) {
  .oe-header__menu-btn {
    display: none;
  }
}

.oe-header__nav-row {
  display: none;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  background: var(--surface, #FFFFFF);
}

@media (min-width: 62rem) {
  .oe-header__nav-row {
    display: block;
  }
}

.oe-header__primary-nav ul {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 1.75rem;
  list-style: none;
  margin: 0;
  padding-block: 0.65rem;
  padding-inline: 0;
}

.oe-header__primary-nav a {
  position: relative;
  display: inline-block;
  padding-block: 0.2rem;
  color: var(--ink, #1B2430);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: -0.005em;
  transition: color 140ms ease;
}

.oe-header__primary-nav a::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  inset-block-end: -0.65rem;
  border-block-end: 2px solid transparent;
  transition: border-color 140ms ease;
}

.oe-header__primary-nav a:hover {
  color: var(--brand, #5C1422);
}

.oe-header__primary-nav a:hover::after {
  border-block-end-color: var(--brand, #5C1422);
}

.oe-header__topic-bar {
  background: var(--surface-tint, #EFECE6);
}

.oe-header__topic-inner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-block: 0.45rem;
  overflow-x: auto;
  scrollbar-width: none;
  scroll-snap-type: inline proximity;
}

.oe-header__topic-inner::-webkit-scrollbar {
  display: none;
}

.oe-header__topic-label {
  flex: none;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-subtle, #6B7785);
  margin-inline-end: 0.35rem;
}

.oe-header__topic-pill {
  position: relative;
  flex: none;
  scroll-snap-align: start;
  padding: 0.32rem 0.78rem;
  min-block-size: 2rem;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--ink-muted, #526071);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: color 140ms ease, background-color 140ms ease, border-color 140ms ease;
}

.oe-header__topic-pill:hover {
  color: var(--brand, #5C1422);
  background: rgba(255, 255, 255, 0.7);
}

.oe-header__topic-pill[aria-pressed='true'] {
  color: var(--brand-deep, #430D18);
  background: var(--surface, #FFFFFF);
  border-color: var(--brand, #5C1422);
}

.oe-header__topic-pill[aria-pressed='true']::after {
  content: "";
  position: absolute;
  inset-inline: 0.5rem;
  inset-block-end: 0;
  border-block-end: 2px solid var(--brand, #5C1422);
}

@media (forced-colors: active) {
  .oe-header__topic-pill[aria-pressed='true']::after {
    border-block-end-color: Highlight;
  }
}

/* Mobile drawer dialog */
.oe-drawer {
  inset: 0 0 0 auto;
  margin: 0;
  padding: 0;
  inline-size: min(22rem, 88dvw);
  max-inline-size: 100dvw;
  block-size: 100dvh;
  max-block-size: 100dvh;
  border: 0;
  border-inline-start: 3px solid var(--brand, #5C1422);
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  box-shadow: -8px 0 32px rgba(27, 36, 48, 0.18);
  overflow-y: auto;
}

.oe-drawer::backdrop {
  background: rgba(27, 36, 48, 0.52);
  backdrop-filter: blur(2px);
}

.oe-drawer__inner {
  display: flex;
  flex-direction: column;
  min-block-size: 100%;
  padding: 1.25rem;
  gap: 1.25rem;
}

.oe-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-block-end: 0.9rem;
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
}

.oe-drawer__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--brand, #5C1422);
}

.oe-drawer__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 2.35rem;
  block-size: 2.35rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 6px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  cursor: pointer;
}

.oe-drawer__close:hover {
  background: var(--surface-tint, #EFECE6);
}

.oe-drawer__section-label {
  margin: 0 0 0.5rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-subtle, #6B7785);
}

.oe-drawer__links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.oe-drawer__links a {
  display: block;
  padding: 0.65rem 0.5rem;
  border-block-end: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  color: var(--ink, #1B2430);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 600;
}

.oe-drawer__links a:hover {
  color: var(--brand, #5C1422);
  background: var(--brand-tint, #F4E8EA);
}

.oe-drawer__topics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.oe-drawer__topic-btn {
  padding: 0.45rem 0.75rem;
  min-block-size: 2.25rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--paper, #F7F6F3);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-drawer__topic-btn[aria-pressed='true'] {
  background: var(--brand, #5C1422);
  border-color: var(--brand, #5C1422);
  color: #FFFFFF;
}

.oe-drawer__auth {
  margin-block-start: auto;
  padding-block-start: 1rem;
  border-block-start: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.oe-drawer__auth-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.65rem 1rem;
  min-block-size: 2.65rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 6px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-drawer__auth-btn--primary {
  background: var(--brand, #5C1422);
  border-color: var(--brand, #5C1422);
  color: #FFFFFF;
}

.oe-drawer__auth-btn--primary:hover {
  background: var(--brand-deep, #430D18);
}

.oe-header__inst-short {
  display: none;
}

@media (max-width: 36rem) {
  .oe-header__tools {
    max-inline-size: none;
    inline-size: 100%;
    order: 3;
  }
  .oe-header__inst-full {
    display: none;
  }
  .oe-header__inst-short {
    display: inline;
  }
}
`;

export function Header({
  activeTopic,
  onSelectTopic,
  searchQuery,
  onSearchChange,
  user,
  isEditor,
  onOpenAdmin,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const cleanupDismiss = installDialogLightDismiss(dialog);
    const handleClose = () => {
      menuBtnRef.current?.setAttribute('aria-expanded', 'false');
    };
    dialog.addEventListener('close', handleClose);
    return () => {
      cleanupDismiss();
      dialog.removeEventListener('close', handleClose);
    };
  }, []);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    menuBtnRef.current?.setAttribute('aria-expanded', 'true');
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  };

  const scrollToPublications = () => {
    const el = document.getElementById('publicaciones');
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handleTopicClick = (topic: TopicId | 'all') => {
    onSelectTopic(topic);
    closeDrawer();
    scrollToPublications();
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToPublications();
  };

  const userDisplay = user?.displayName || user?.email || 'Cuenta verificada';

  return (
    <>
      <style>{HEADER_STYLES}</style>
      <header className="oe-header" id="inicio">
        <div className="oe-header__topbar">
          <div className="container oe-header__topbar-inner">
            <p className="oe-header__inst">
              <span className="oe-header__inst-full">
                Facultad de Ciencias Económicas
                <span className="oe-header__inst-sep" aria-hidden="true">·</span>
                Universidad Nacional Mayor de San Marcos
              </span>
              <span className="oe-header__inst-short">
                FCE · UNMSM
              </span>
            </p>

            <div className="oe-header__top-actions">
              <span className="oe-header__quick-links" aria-label="Accesos rápidos">
                <a href="#publicaciones">Archivo</a>
                <a href="#nosotros">Gobernanza</a>
                <a href="#boletin">Suscripción</a>
              </span>
              <span className="oe-header__top-divider" aria-hidden="true" />
              <div className="oe-header__auth-group">
                {user ? (
                  <>
                    <span className="oe-header__user-label" title={userDisplay}>
                      <UserIcon size={13} aria-hidden="true" />
                      {userDisplay}
                    </span>
                    <button
                      type="button"
                      className={`oe-header__top-btn ${isEditor ? 'oe-header__top-btn--solid' : ''}`}
                      onClick={onOpenAdmin}
                    >
                      <ShieldCheck size={13} aria-hidden="true" />
                      {isEditor ? 'Panel Editorial' : 'Mi cuenta'}
                    </button>
                    <button
                      type="button"
                      className="oe-header__top-btn"
                      onClick={onSignOut}
                    >
                      <LogOut size={13} aria-hidden="true" />
                      Salir
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="oe-header__top-btn"
                      onClick={onSignIn}
                    >
                      <LogIn size={13} aria-hidden="true" />
                      Ingresar
                    </button>
                    <button
                      type="button"
                      className="oe-header__top-btn oe-header__top-btn--solid"
                      onClick={onOpenAdmin}
                    >
                      <ShieldCheck size={13} aria-hidden="true" />
                      Panel Editorial
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="oe-header__masthead">
          <div className="container oe-header__masthead-inner">
            <a className="oe-header__brand" href="#inicio" aria-label="Observatorio Económico FCE-UNMSM, inicio">
              <svg
                className="oe-header__monogram"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="48" height="48" rx="6" fill="#5C1422" />
                <rect x="4" y="4" width="40" height="40" rx="3" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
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
              <span className="oe-header__brand-text">
                <span className="oe-header__brand-title">Observatorio Económico</span>
                <span className="oe-header__brand-sub">FCE · UNMSM</span>
              </span>
            </a>

            <div className="oe-header__tools">
              <form className="oe-header__search" role="search" onSubmit={handleSearchSubmit}>
                <Search className="oe-header__search-icon" size={16} aria-hidden="true" />
                <label htmlFor="oe-header-search-input" className="visually-hidden">
                  Buscar publicaciones, códigos o autores
                </label>
                <input
                  id="oe-header-search-input"
                  className="oe-header__search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar por tema, código o autor..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="oe-header__search-clear"
                    onClick={() => onSearchChange('')}
                    aria-label="Limpiar búsqueda"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </form>
            </div>

            <button
              ref={menuBtnRef}
              type="button"
              className="oe-header__menu-btn"
              onClick={openDrawer}
              aria-expanded="false"
              aria-controls="oe-mobile-drawer"
              aria-label="Abrir menú de navegación"
            >
              <Menu size={18} aria-hidden="true" />
              <span>Menú</span>
            </button>
          </div>
        </div>

        <div className="oe-header__nav-row">
          <div className="container">
            <nav className="oe-header__primary-nav" aria-label="Navegación principal">
              <ul>
                {SECTION_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="oe-header__topic-bar">
          <div className="container oe-header__topic-inner" role="group" aria-label="Filtrar por eje temático">
            <span className="oe-header__topic-label" aria-hidden="true">Ejes:</span>
            {TOPIC_OPTIONS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                className="oe-header__topic-pill"
                aria-pressed={activeTopic === topic.id}
                onClick={() => handleTopicClick(topic.id)}
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <dialog
        id="oe-mobile-drawer"
        ref={drawerRef}
        className="oe-drawer"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-label="Menú de navegación"
      >
        <div className="oe-drawer__inner">
          <div className="oe-drawer__head">
            <h2 className="oe-drawer__title">Observatorio Económico</h2>
            <button
              type="button"
              className="oe-drawer__close"
              onClick={closeDrawer}
              aria-label="Cerrar menú"
              autoFocus
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Secciones del portal">
            <p className="oe-drawer__section-label">Secciones</p>
            <ul className="oe-drawer__links">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={closeDrawer}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="oe-drawer__section-label">Ejes temáticos</p>
            <div className="oe-drawer__topics" role="group" aria-label="Filtrar publicaciones por eje temático">
              {TOPIC_OPTIONS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className="oe-drawer__topic-btn"
                  aria-pressed={activeTopic === topic.id}
                  onClick={() => handleTopicClick(topic.id)}
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </div>

          <div className="oe-drawer__auth">
            <p className="oe-drawer__section-label">Acceso institucional</p>
            {user ? (
              <>
                <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted, #526071)' }}>
                  Sesión iniciada: <strong>{userDisplay}</strong>
                </span>
                <button
                  type="button"
                  className="oe-drawer__auth-btn oe-drawer__auth-btn--primary"
                  onClick={() => {
                    closeDrawer();
                    onOpenAdmin();
                  }}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  {isEditor ? 'Abrir Panel Editorial' : 'Mi cuenta'}
                </button>
                <button
                  type="button"
                  className="oe-drawer__auth-btn"
                  onClick={() => {
                    closeDrawer();
                    onSignOut();
                  }}
                >
                  <LogOut size={16} aria-hidden="true" />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="oe-drawer__auth-btn oe-drawer__auth-btn--primary"
                  onClick={() => {
                    closeDrawer();
                    onOpenAdmin();
                  }}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  Panel Editorial
                </button>
                <button
                  type="button"
                  className="oe-drawer__auth-btn"
                  onClick={() => {
                    closeDrawer();
                    onSignIn();
                  }}
                >
                  <LogIn size={16} aria-hidden="true" />
                  Ingresar
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
