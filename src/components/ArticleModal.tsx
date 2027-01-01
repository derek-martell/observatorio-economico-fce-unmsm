import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Quote,
  UserCheck,
  X,
} from 'lucide-react';
import { installDialogLightDismiss } from '../lib/formA11y';
import { CATEGORY_LABELS, TOPIC_LABELS, type Publication } from '../types/observatory';

export interface ArticleModalProps {
  publication: Publication | null;
  onClose: () => void;
}

const MODAL_STYLES = `
.oe-article-dialog {
  inline-size: min(52rem, calc(100dvw - 1.5rem));
  max-inline-size: 52rem;
  max-block-size: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-block-start: 4px solid var(--brand, #5C1422);
  border-radius: 6px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  box-shadow: 0 24px 64px rgba(27, 36, 48, 0.24);
  overflow: hidden;
}

.oe-article-dialog[open] {
  display: flex;
  flex-direction: column;
}

.oe-article-dialog::backdrop {
  background: rgba(27, 36, 48, 0.56);
  backdrop-filter: blur(2px);
}

.oe-article__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem clamp(1.1rem, 0.8rem + 1.2vw, 2rem);
  background: var(--paper, #F7F6F3);
  border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  flex: none;
}

.oe-article__bar-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.oe-article__code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--brand, #5C1422);
  background: var(--brand-tint, #F4E8EA);
  padding: 0.2rem 0.5rem;
  border-radius: 3px;
}

.oe-article__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-block-size: 2.2rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  flex: none;
}

.oe-article__close:hover {
  background: var(--surface-tint, #EFECE6);
}

.oe-article__scroll {
  overflow-y: auto;
  padding: clamp(1.4rem, 1rem + 1.6vw, 2.5rem);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.oe-article__reading {
  max-inline-size: 65ch;
  margin-inline: auto;
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.oe-article__title {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: clamp(1.45rem, 1.15rem + 1.3vw, 2.1rem);
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.015em;
  color: var(--ink, #1B2430);
  text-wrap: balance;
}

.oe-article__subtitle {
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.08rem;
  line-height: 1.45;
  color: var(--ink-muted, #526071);
  text-wrap: pretty;
}

.oe-article__byline {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  padding-block: 0.85rem;
  border-block: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  font-size: 0.85rem;
  color: var(--ink-muted, #526071);
}

.oe-article__byline-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.oe-article__findings {
  background: var(--brand-tint, #F4E8EA);
  border-inline-start: 4px solid var(--brand, #5C1422);
  border-radius: 0 4px 4px 0;
  padding: 1.1rem 1.25rem;
}

.oe-article__findings-title {
  margin: 0 0 0.6rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand-deep, #430D18);
}

.oe-article__findings ul {
  margin: 0;
  padding-inline-start: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.92rem;
  line-height: 1.5;
  color: var(--ink, #1B2430);
}

.oe-article__body p {
  margin: 0 0 1.05rem;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1.04rem;
  line-height: 1.72;
  color: var(--ink, #1B2430);
  text-wrap: pretty;
  overflow-wrap: break-word;
}

.oe-article__body p:last-child {
  margin-block-end: 0;
}

.oe-article__box {
  background: var(--paper, #F7F6F3);
  border: 1px solid var(--line-soft, rgba(27, 36, 48, 0.08));
  border-radius: 4px;
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.oe-article__box-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.oe-article__box-title {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--ink-muted, #526071);
}

.oe-article__box-text {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--ink, #1B2430);
  overflow-wrap: break-word;
}

.oe-article__copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.72rem;
  min-block-size: 1.95rem;
  border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  border-radius: 4px;
  background: var(--surface, #FFFFFF);
  color: var(--ink, #1B2430);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.oe-article__copy-btn:hover {
  border-color: var(--brand, #5C1422);
  color: var(--brand, #5C1422);
}

.oe-article__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.oe-article__ext-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1rem;
  min-block-size: 2.35rem;
  border: 1px solid var(--data, #2E6F73);
  border-radius: 4px;
  background: var(--data-tint, #E6F1F1);
  color: var(--data-deep, #215256);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
}

.oe-article__ext-link:hover {
  background: var(--data, #2E6F73);
  color: #FFFFFF;
}

.oe-article__disclaimer {
  margin: 0;
  padding-block-start: 1rem;
  border-block-start: 1px solid var(--line, rgba(27, 36, 48, 0.14));
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--ink-subtle, #6B7785);
  font-style: italic;
}
`;

function formatDateLong(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function ArticleModal({ publication, onClose }: ArticleModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanupDismiss = installDialogLightDismiss(dialog);
    const handleClose = () => {
      setCopied(false);
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => {
      cleanupDismiss();
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (publication) {
      setCopied(false);
      if (!dialog.open) {
        dialog.showModal();
      }
      const scrollArea = dialog.querySelector('.oe-article__scroll');
      if (scrollArea) scrollArea.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [publication]);

  const handleCopyCitation = async () => {
    if (!publication) return;
    const text = publication.suggestedCitation;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const paragraphs = publication
    ? publication.body
        .split(/\n{2,}/)
        .flatMap((block) => (block.trim() ? [block.trim()] : []))
    : [];

  return (
    <>
      <style>{MODAL_STYLES}</style>
      <dialog
        ref={dialogRef}
        className="oe-article-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="article-modal-title"
      >
        {publication && (
          <>
            <div className="oe-article__bar">
              <div className="oe-article__bar-meta">
                <span className="oe-article__code">{publication.code}</span>
                <span className="tag tag--brand">{CATEGORY_LABELS[publication.category]}</span>
                <span className="tag tag--data">{TOPIC_LABELS[publication.topic]}</span>
              </div>
              <button
                type="button"
                className="oe-article__close"
                onClick={() => dialogRef.current?.close()}
                aria-label="Cerrar publicación"
                autoFocus
              >
                <X size={16} aria-hidden="true" />
                <span>Cerrar</span>
              </button>
            </div>

            <div className="oe-article__scroll">
              <article className="oe-article__reading">
                <header>
                  <h2 id="article-modal-title" className="oe-article__title">
                    {publication.title}
                  </h2>
                  {publication.subtitle && (
                    <p className="oe-article__subtitle" style={{ marginBlockStart: '0.55rem' }}>
                      {publication.subtitle}
                    </p>
                  )}

                  <div className="oe-article__byline" style={{ marginBlockStart: '1rem' }}>
                    <span className="oe-article__byline-item">
                      <strong>Autores:</strong> {publication.authors.join(', ')}
                    </span>
                    {publication.advisor && (
                      <span className="oe-article__byline-item">
                        <UserCheck size={14} aria-hidden="true" />
                        Revisión docente: {publication.advisor}
                      </span>
                    )}
                    <span className="oe-article__byline-item">
                      <Calendar size={14} aria-hidden="true" />
                      {formatDateLong(publication.publishedAt)}
                    </span>
                  </div>
                </header>

                {publication.keyFindings.length > 0 && (
                  <aside className="oe-article__findings" aria-label="Hallazgos clave">
                    <h3 className="oe-article__findings-title">Hallazgos clave</h3>
                    <ul>
                      {publication.keyFindings.map((finding, i) => (
                        <li key={i}>{finding}</li>
                      ))}
                    </ul>
                  </aside>
                )}

                <div className="oe-article__body">
                  {paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                {publication.sources && (
                  <div className="oe-article__box">
                    <h3 className="oe-article__box-title">
                      <BookOpen size={13} aria-hidden="true" />
                      Fuentes oficiales y datos
                    </h3>
                    <p className="oe-article__box-text">{publication.sources}</p>
                  </div>
                )}

                {publication.suggestedCitation && (
                  <div className="oe-article__box">
                    <div className="oe-article__box-head">
                      <h3 className="oe-article__box-title">
                        <Quote size={13} aria-hidden="true" />
                        Cita sugerida (formato APA)
                      </h3>
                      <button
                        type="button"
                        className="oe-article__copy-btn"
                        onClick={handleCopyCitation}
                        aria-live="polite"
                      >
                        {copied ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            Cita copiada
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            Copiar cita
                          </>
                        )}
                      </button>
                    </div>
                    <p className="oe-article__box-text">{publication.suggestedCitation}</p>
                  </div>
                )}

                {(publication.pdfUrl || publication.repoUrl) && (
                  <div className="oe-article__links">
                    {publication.pdfUrl && (
                      <a
                        className="oe-article__ext-link"
                        href={publication.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileText size={15} aria-hidden="true" />
                        Descargar documento (PDF)
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                    {publication.repoUrl && (
                      <a
                        className="oe-article__ext-link"
                        href={publication.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <BookOpen size={15} aria-hidden="true" />
                        Repositorio y código replicable
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                <p className="oe-article__disclaimer">
                  Las opiniones, análisis, estimaciones y conclusiones expresados en esta
                  publicación corresponden exclusivamente a sus autores y no comprometen
                  necesariamente la posición institucional de la Facultad de Ciencias Económicas ni
                  de la Universidad Nacional Mayor de San Marcos.
                </p>
              </article>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
