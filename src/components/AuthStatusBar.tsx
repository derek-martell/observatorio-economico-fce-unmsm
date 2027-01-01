import { AlertCircle, AlertTriangle, CheckCircle2, ExternalLink, Info, X } from 'lucide-react';
import { getStandaloneUrl } from '../lib/firebase';

export interface AuthNotice {
  tone: 'info' | 'warning' | 'error';
  message: string;
  needsStandaloneBrowser?: boolean;
}

export interface AuthStatusBarProps {
  notice: AuthNotice | null;
  onDismiss: () => void;
}

export function AuthStatusBar({ notice, onDismiss }: AuthStatusBarProps) {
  if (!notice) return null;

  const isAlert = notice.tone === 'error' || notice.tone === 'warning';
  const Icon =
    notice.tone === 'error'
      ? AlertCircle
      : notice.tone === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <div
      className={`oe-auth-bar oe-auth-bar--${notice.tone}`}
      role={isAlert ? 'alert' : 'status'}
      aria-live={isAlert ? 'assertive' : 'polite'}
    >
      <style>{`
        .oe-auth-bar {
          border-block-end: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          background: var(--surface, #ffffff);
          color: var(--ink, #1b2430);
          font-size: 0.9rem;
          line-height: 1.5;
        }
        .oe-auth-bar--warning {
          background: var(--warning-bg, #fbf5e6);
          border-block-end-color: rgba(122, 82, 0, 0.28);
          color: #5c3d00;
        }
        .oe-auth-bar--error {
          background: var(--error-bg, #fdeceb);
          border-block-end-color: rgba(180, 35, 24, 0.28);
          color: #8a1c14;
        }
        .oe-auth-bar--info {
          background: var(--data-tint, #e6f1f1);
          border-block-end-color: rgba(46, 111, 115, 0.26);
          color: var(--data-deep, #215256);
        }
        .oe-auth-bar__inner {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem 1rem;
          padding-block: 0.65rem;
        }
        .oe-auth-bar__content {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          min-inline-size: 0;
          flex: 1 1 18rem;
        }
        .oe-auth-bar__icon {
          flex: none;
          margin-block-start: 0.15rem;
        }
        .oe-auth-bar__actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .oe-auth-bar__link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          min-block-size: 2.25rem;
          padding: 0.3rem 0.7rem;
          border-radius: 0.25rem;
          border: 1px solid currentColor;
          background: rgba(255, 255, 255, 0.72);
          color: inherit;
          font-weight: 600;
          font-size: 0.85rem;
          text-decoration: none;
          white-space: nowrap;
        }
        .oe-auth-bar__link:hover {
          background: rgba(255, 255, 255, 0.96);
        }
        .oe-auth-bar__dismiss {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-inline-size: 2.25rem;
          min-block-size: 2.25rem;
          padding: 0.25rem;
          border: 1px solid transparent;
          border-radius: 0.25rem;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        .oe-auth-bar__dismiss:hover {
          background: rgba(27, 36, 48, 0.08);
        }
      `}</style>
      <div className="container oe-auth-bar__inner">
        <div className="oe-auth-bar__content">
          <Icon size={18} className="oe-auth-bar__icon" aria-hidden="true" />
          <p style={{ margin: 0, overflowWrap: 'break-word' }}>{notice.message}</p>
        </div>
        <div className="oe-auth-bar__actions">
          {notice.needsStandaloneBrowser && (
            <a
              href={getStandaloneUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="oe-auth-bar__link"
            >
              <span>Abrir en navegador para iniciar sesión</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            className="oe-auth-bar__dismiss"
            onClick={onDismiss}
            aria-label="Cerrar aviso"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error' | 'info';
  text: string;
}

export interface ToastRegionProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastRegion({ toast, onDismiss }: ToastRegionProps) {
  if (!toast) return null;

  const isError = toast.tone === 'error';
  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  return (
    <div
      className={`toast oe-toast oe-toast--${toast.tone}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <style>{`
        .oe-toast {
          position: fixed;
          inset-block-end: 1.25rem;
          inset-inline-end: 1.25rem;
          z-index: 900;
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          max-inline-size: min(26rem, calc(100vw - 2rem));
          padding: 0.85rem 1rem;
          border-radius: 0.375rem;
          border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          background: var(--ink, #1b2430);
          color: #ffffff;
          box-shadow: 0 12px 30px rgba(27, 36, 48, 0.22);
          font-size: 0.9rem;
          line-height: 1.45;
        }
        .oe-toast--success {
          border-inline-start: 4px solid #2ea47a;
        }
        .oe-toast--error {
          background: #7f1d1d;
          border-inline-start: 4px solid #fca5a5;
        }
        .oe-toast--info {
          border-inline-start: 4px solid #59a5aa;
        }
        .oe-toast__icon {
          flex: none;
          margin-block-start: 0.1rem;
        }
        .oe-toast__text {
          margin: 0;
          flex: 1 1 auto;
          overflow-wrap: break-word;
        }
        .oe-toast__close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
          min-inline-size: 1.75rem;
          min-block-size: 1.75rem;
          margin: -0.2rem -0.25rem -0.2rem 0;
          border: 0;
          border-radius: 0.25rem;
          background: transparent;
          color: rgba(255, 255, 255, 0.82);
          cursor: pointer;
        }
        .oe-toast__close:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.12);
        }
      `}</style>
      <Icon size={18} className="oe-toast__icon" aria-hidden="true" />
      <p className="oe-toast__text">{toast.text}</p>
      <button
        type="button"
        className="oe-toast__close"
        onClick={onDismiss}
        aria-label="Cerrar notificación"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
