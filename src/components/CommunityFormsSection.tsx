import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Mail,
  Send,
  Trash2,
} from 'lucide-react';
import {
  INQUIRY_TYPE_LABELS,
  TOPIC_LABELS,
  type InquiryType,
  type SubscriberRecord,
  type TopicId,
} from '../types/observatory';
import {
  auth,
  getStandaloneUrl,
  isEmbeddedPreview,
  signInWithGoogle,
} from '../lib/firebase';
import {
  createInquiry,
  deleteMySubscriber,
  saveMySubscriber,
} from '../lib/observatoryApi';
import { initFormA11y } from '../lib/formA11y';

export interface CommunityFormsSectionProps {
  user: User | null;
  mySubscriber: SubscriberRecord | null;
  onSubscriberChange: (sub: SubscriberRecord | null) => void;
  onAuthWarning: (message: string, needsStandaloneBrowser: boolean) => void;
  onNotify: (text: string, tone: 'success' | 'error' | 'info') => void;
}

const TOPIC_OPTIONS: TopicId[] = [
  'macro_finanzas',
  'mercado_laboral',
  'sectorial_regional',
  'politica_publica',
];

const INQUIRY_TYPES: { id: InquiryType; label: string; desc: string }[] = [
  {
    id: 'consulta',
    label: INQUIRY_TYPE_LABELS.consulta,
    desc: 'Dudas sobre datos, notas o metodología.',
  },
  {
    id: 'prensa',
    label: INQUIRY_TYPE_LABELS.prensa,
    desc: 'Entrevistas, vocerías y pedidos de medios.',
  },
  {
    id: 'colaboracion',
    label: INQUIRY_TYPE_LABELS.colaboracion,
    desc: 'Coautorías, bases de datos o alianzas.',
  },
  {
    id: 'convocatoria',
    label: INQUIRY_TYPE_LABELS.convocatoria,
    desc: 'Participación estudiantil o docente.',
  },
];

export function CommunityFormsSection({
  user,
  mySubscriber,
  onSubscriberChange,
  onAuthWarning,
  onNotify,
}: CommunityFormsSectionProps) {
  const subFormRef = useRef<HTMLFormElement>(null);
  const inqFormRef = useRef<HTMLFormElement>(null);

  // Newsletter state
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subAffiliation, setSubAffiliation] = useState('');
  const [subTopics, setSubTopics] = useState<TopicId[]>([
    'macro_finanzas',
    'mercado_laboral',
  ]);
  const [subTopicError, setSubTopicError] = useState('');
  const [subSubmitting, setSubSubmitting] = useState(false);
  const [subConfirmCancel, setSubConfirmCancel] = useState(false);
  const [subFeedback, setSubFeedback] = useState<{
    tone: 'success' | 'error' | 'warning';
    text: string;
    needsStandaloneBrowser?: boolean;
  } | null>(null);

  // Contact / press inquiry state
  const [inqType, setInqType] = useState<InquiryType>('consulta');
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqOrg, setInqOrg] = useState('');
  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqFeedback, setInqFeedback] = useState<{
    tone: 'success' | 'error' | 'warning';
    text: string;
    needsStandaloneBrowser?: boolean;
  } | null>(null);

  useEffect(() => {
    const cleanupSub = subFormRef.current
      ? initFormA11y(subFormRef.current)
      : undefined;
    const cleanupInq = inqFormRef.current
      ? initFormA11y(inqFormRef.current)
      : undefined;
    return () => {
      cleanupSub?.();
      cleanupInq?.();
    };
  }, []);

  // Prefill newsletter form from existing SubscriberRecord or Google profile
  useEffect(() => {
    if (mySubscriber) {
      setSubName(mySubscriber.fullName || '');
      setSubEmail(mySubscriber.email || '');
      setSubAffiliation(mySubscriber.affiliation || '');
      setSubTopics(
        mySubscriber.topics.length > 0
          ? mySubscriber.topics
          : ['macro_finanzas'],
      );
      setSubTopicError('');
    } else if (user) {
      setSubName((prev) => prev || user.displayName || '');
      setSubEmail((prev) => prev || user.email || '');
    }
  }, [mySubscriber, user]);

  useEffect(() => {
    if (user) {
      setInqName((prev) => prev || user.displayName || '');
      setInqEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const toggleSubTopic = (topic: TopicId) => {
    setSubTopics((prev) => {
      const exists = prev.includes(topic);
      const next = exists ? prev.filter((t) => t !== topic) : [...prev, topic];
      if (next.length > 0) setSubTopicError('');
      return next;
    });
  };

  const resolveAuthenticatedUser = async (
    setFeedback: (val: {
      tone: 'success' | 'error' | 'warning';
      text: string;
      needsStandaloneBrowser?: boolean;
    }) => void,
  ): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const result = await signInWithGoogle();
    if (result.user) return result.user;

    const msg =
      result.errorMessage ||
      'Para registrar tu envío debes validar tu identidad con Google.';
    const needsStandalone = Boolean(
      result.needsStandaloneBrowser || isEmbeddedPreview(),
    );
    setFeedback({
      tone: 'warning',
      text: msg,
      needsStandaloneBrowser: needsStandalone,
    });
    onAuthWarning(msg, needsStandalone);
    return null;
  };

  const handleSubscribeSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubFeedback(null);

    if (subTopics.length === 0) {
      setSubTopicError('Selecciona al menos un tema para recibir el boletín.');
      return;
    }
    setSubTopicError('');

    setSubSubmitting(true);
    try {
      const activeUser = await resolveAuthenticatedUser(setSubFeedback);
      if (!activeUser) return;

      const payload = {
        email: subEmail.trim(),
        fullName: subName.trim(),
        affiliation: subAffiliation.trim(),
        topics: subTopics,
        active: true,
      };
      await saveMySubscriber(activeUser.uid, payload);
      const updated: SubscriberRecord = {
        uid: activeUser.uid,
        ownerId: activeUser.uid,
        ...payload,
      };
      onSubscriberChange(updated);
      setSubConfirmCancel(false);
      const msg = mySubscriber
        ? 'Tus preferencias del boletín fueron actualizadas.'
        : 'Suscripción confirmada. Recibirás las ediciones de los temas elegidos.';
      setSubFeedback({ tone: 'success', text: msg });
      onNotify(msg, 'success');
    } catch (err) {
      const msg = formatCommunityError(
        err,
        'No pudimos guardar tu suscripción. Verifica tus datos e intenta nuevamente.',
      );
      setSubFeedback({ tone: 'error', text: msg });
      onNotify('Error al guardar la suscripción al boletín.', 'error');
    } finally {
      setSubSubmitting(false);
    }
  };

  const handleCancelSubscription = async () => {
    const activeUser = auth.currentUser || user;
    if (!activeUser) return;
    setSubSubmitting(true);
    setSubFeedback(null);
    try {
      await deleteMySubscriber(activeUser.uid);
      onSubscriberChange(null);
      setSubConfirmCancel(false);
      const msg = 'Tu suscripción al boletín fue cancelada.';
      setSubFeedback({ tone: 'success', text: msg });
      onNotify(msg, 'info');
    } catch (err) {
      const msg = formatCommunityError(
        err,
        'No pudimos cancelar la suscripción. Intenta nuevamente.',
      );
      setSubFeedback({ tone: 'error', text: msg });
      onNotify('Error al cancelar la suscripción.', 'error');
    } finally {
      setSubSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInqFeedback(null);
    setInqSubmitting(true);
    try {
      const activeUser = await resolveAuthenticatedUser(setInqFeedback);
      if (!activeUser) return;

      await createInquiry(activeUser.uid, {
        fullName: inqName.trim(),
        email: inqEmail.trim(),
        organization: inqOrg.trim(),
        inquiryType: inqType,
        subject: inqSubject.trim(),
        message: inqMessage.trim(),
      });

      setInqSubject('');
      setInqMessage('');
      setInqOrg('');
      setInqType('consulta');
      inqFormRef.current?.reset();
      // Keep user's name and email ready for follow-up inquiries
      setInqName(activeUser.displayName || inqName);
      setInqEmail(activeUser.email || inqEmail);

      const msg =
        'Consulta registrada correctamente. El equipo editorial responderá a tu correo institucional o personal.';
      setInqFeedback({ tone: 'success', text: msg });
      onNotify('Consulta enviada al Observatorio.', 'success');
    } catch (err) {
      const msg = formatCommunityError(
        err,
        'No pudimos registrar tu consulta. Verifica tus datos e intenta nuevamente.',
      );
      setInqFeedback({ tone: 'error', text: msg });
      onNotify('Error al enviar la consulta.', 'error');
    } finally {
      setInqSubmitting(false);
    }
  };

  function formatCommunityError(err: unknown, fallback: string): string {
    if (!(err instanceof Error)) return fallback;
    const raw = err.message || '';
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as { error?: string };
        const inner = (parsed.error || '').toLowerCase();
        if (inner.includes('permission') || inner.includes('insufficient')) {
          return 'No cuentas con permisos para registrar este cambio con la sesión actual.';
        }
        if (inner.includes('network') || inner.includes('offline') || inner.includes('unavailable')) {
          return 'Sin conexión en este momento. Intenta nuevamente en unos segundos.';
        }
        return fallback;
      } catch {
        return fallback;
      }
    }
    const lower = raw.toLowerCase();
    if (lower.includes('firestore') || lower.includes('firebase')) return fallback;
    return raw || fallback;
  }

  return (
    <section
      id="boletin"
      className="section oe-community"
      aria-labelledby="boletin-heading"
    >
      <style>{`
        .oe-community {
          background: var(--surface-tint, #efece6);
          border-block-start: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          padding-block: clamp(3rem, 5vw, 4.5rem);
        }
        .oe-community__header {
          max-inline-size: 46rem;
          margin-block-end: 2rem;
        }
        .oe-community__eyebrow {
          margin: 0 0 0.5rem;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: var(--brand, #5c1422);
        }
        .oe-community__title {
          margin: 0 0 0.65rem;
          font-family: var(--font-serif, 'Source Serif 4', Georgia, serif);
          font-size: clamp(1.65rem, 2.8vw, 2.25rem);
          line-height: 1.2;
          color: var(--ink, #1b2430);
          text-wrap: balance;
        }
        .oe-community__lead {
          margin: 0;
          font-size: 1rem;
          line-height: 1.6;
          color: var(--ink-muted, #526071);
          text-wrap: pretty;
        }
        .oe-community__grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
          gap: 1.5rem;
          align-items: start;
        }
        .oe-community__card {
          background: var(--surface, #ffffff);
          border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          border-block-start: 3px solid var(--brand, #5c1422);
          border-radius: 0.25rem;
          padding: clamp(1.25rem, 2.4vw, 2rem);
        }
        .oe-community__card--contact {
          border-block-start-color: var(--data, #2e6f73);
        }
        .oe-community__card-head {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
          margin-block-end: 0.75rem;
        }
        .oe-community__card-title-wrap {
          display: flex;
          align-items: center;
          gap: 0.55rem;
        }
        .oe-community__card-title {
          margin: 0;
          font-family: var(--font-serif, 'Source Serif 4', Georgia, serif);
          font-size: 1.35rem;
          line-height: 1.25;
          color: var(--ink, #1b2430);
        }
        .oe-community__card-desc {
          margin: 0 0 1.25rem;
          font-size: 0.93rem;
          line-height: 1.55;
          color: var(--ink-muted, #526071);
        }
        .oe-community__auth-note {
          margin: 0 0 1.25rem;
          padding: 0.7rem 0.85rem;
          border-inline-start: 3px solid var(--data, #2e6f73);
          background: var(--paper, #f7f6f3);
          font-size: 0.85rem;
          line-height: 1.5;
          color: var(--ink-muted, #526071);
        }
        .oe-community__form {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }
        .oe-community__field {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .oe-community__field label,
        .oe-community__legend {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--ink, #1b2430);
          line-height: 1.4;
        }
        .oe-community__req {
          color: var(--brand, #5c1422);
        }
        .oe-community__hint {
          display: block;
          font-size: 0.82rem;
          line-height: 1.4;
          color: var(--ink-subtle, #6b7785);
          margin-block-end: 0.15rem;
        }
        .oe-community__input {
          inline-size: 100%;
          min-block-size: 2.75rem;
          padding: 0.6rem 0.75rem;
          border: 1px solid rgba(27, 36, 48, 0.34);
          border-radius: 0.25rem;
          background: var(--surface, #ffffff);
          color: var(--ink, #1b2430);
          font: inherit;
          font-size: max(1rem, 1em);
          line-height: 1.4;
          box-sizing: border-box;
        }
        .oe-community__textarea {
          resize: vertical;
          min-block-size: 7.5rem;
        }
        .oe-community__input:focus-visible {
          outline: 2px solid var(--brand, #5c1422);
          outline-offset: 2px;
        }
        .oe-community__input:is(:user-invalid, .user-invalid-fallback) {
          border-color: var(--error, #b42318);
          background-color: var(--error-bg, #fdeceb);
        }
        .oe-community__input:is(:user-valid, .user-valid-fallback) {
          border-color: var(--positive, #006b47);
        }
        .oe-community__error {
          display: none;
          align-items: flex-start;
          gap: 0.35rem;
          color: var(--error, #b42318);
          font-size: 0.84rem;
          line-height: 1.4;
          margin-block-start: 0.15rem;
        }
        .oe-community__input:is(:user-invalid, .user-invalid-fallback) + .oe-community__error {
          display: flex;
        }
        .oe-community__error--always {
          display: flex;
        }
        .oe-community__err-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
          inline-size: 1.05rem;
          block-size: 1.05rem;
          margin-block-start: 0.12rem;
          border-radius: 50%;
          background: var(--error, #b42318);
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 700;
          line-height: 1;
        }
        .oe-community__fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          min-inline-size: 0;
        }
        .oe-community__topics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
          gap: 0.5rem;
          margin-block-start: 0.35rem;
        }
        .oe-community__check-card {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          min-block-size: 2.75rem;
          padding: 0.5rem 0.7rem;
          border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          border-radius: 0.25rem;
          background: var(--paper, #f7f6f3);
          font-size: 0.88rem;
          font-weight: 500;
          color: var(--ink, #1b2430);
          cursor: pointer;
        }
        .oe-community__check-card:has(input:checked) {
          border-color: var(--brand, #5c1422);
          background: var(--brand-tint, #f4e8ea);
        }
        .oe-community__check-card input {
          inline-size: 1.05rem;
          block-size: 1.05rem;
          accent-color: var(--brand, #5c1422);
          flex: none;
        }
        .oe-community__radios-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
          gap: 0.5rem;
          margin-block-start: 0.35rem;
        }
        .oe-community__radio-card {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          padding: 0.6rem 0.7rem;
          border: 1px solid var(--line, rgba(27, 36, 48, 0.14));
          border-radius: 0.25rem;
          background: var(--paper, #f7f6f3);
          cursor: pointer;
        }
        .oe-community__radio-card:has(input:checked) {
          border-color: var(--data, #2e6f73);
          background: var(--data-tint, #e6f1f1);
        }
        .oe-community__radio-card input {
          margin-block-start: 0.2rem;
          inline-size: 1rem;
          block-size: 1rem;
          accent-color: var(--data, #2e6f73);
          flex: none;
        }
        .oe-community__radio-title {
          display: block;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--ink, #1b2430);
          line-height: 1.3;
        }
        .oe-community__radio-desc {
          display: block;
          font-size: 0.78rem;
          line-height: 1.35;
          color: var(--ink-muted, #526071);
          margin-block-start: 0.15rem;
        }
        .oe-community__counter {
          display: flex;
          justify-content: flex-end;
          font-size: 0.78rem;
          color: var(--ink-subtle, #6b7785);
          font-variant-numeric: tabular-nums;
          margin-block-start: 0.15rem;
        }
        .oe-community__actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem;
          margin-block-start: 0.25rem;
        }
        .oe-community__confirm {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
          padding: 0.65rem 0.85rem;
          border: 1px solid rgba(180, 35, 24, 0.3);
          border-radius: 0.25rem;
          background: var(--error-bg, #fdeceb);
          font-size: 0.85rem;
          color: #8a1c14;
        }
        .oe-community__feedback {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
          padding: 0.75rem 0.9rem;
          border-radius: 0.25rem;
          font-size: 0.88rem;
          line-height: 1.45;
          border: 1px solid transparent;
        }
        .oe-community__feedback--success {
          background: var(--positive-bg, #e9f5f0);
          border-color: rgba(0, 107, 71, 0.25);
          color: #004f34;
        }
        .oe-community__feedback--error {
          background: var(--error-bg, #fdeceb);
          border-color: rgba(180, 35, 24, 0.28);
          color: #8a1c14;
        }
        .oe-community__feedback--warning {
          background: var(--warning-bg, #fbf5e6);
          border-color: rgba(122, 82, 0, 0.28);
          color: #5c3d00;
        }
        .oe-community__ext-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          margin-block-start: 0.4rem;
          font-weight: 600;
          color: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .oe-community__row-2 {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
          gap: 1rem;
        }
        .oe-community__badge-active {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.2rem 0.55rem;
          border-radius: 0.2rem;
          background: var(--positive-bg, #e9f5f0);
          color: var(--positive, #006b47);
          font-size: 0.78rem;
          font-weight: 700;
        }
        @media (pointer: coarse) {
          .oe-community__input,
          .oe-community__check-card {
            min-block-size: 3rem;
          }
        }
      `}</style>

      <div className="container">
        <div className="oe-community__header">
          <p className="oe-community__eyebrow">Comunidad y contacto</p>
          <h2 id="boletin-heading" className="oe-community__title">
            Boletín económico y mesa de consultas
          </h2>
          <p className="oe-community__lead">
            Recibe cada semana las notas de coyuntura y gráficos seleccionados por el equipo
            editorial, o envíanos solicitudes de prensa, colaboración académica e investigación.
          </p>
        </div>

        <div className="oe-community__grid">
          {/* Newsletter card */}
          <div className="oe-community__card" id="boletin-card">
            <div className="oe-community__card-head">
              <div className="oe-community__card-title-wrap">
                <Mail size={20} color="var(--brand, #5c1422)" aria-hidden="true" />
                <h3 className="oe-community__card-title">Boletín del Observatorio</h3>
              </div>
              {mySubscriber && (
                <span className="oe-community__badge-active">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {mySubscriber.active ? 'Suscripción activa' : 'En pausa'}
                </span>
              )}
            </div>
            <p className="oe-community__card-desc">
              Elige los ejes temáticos de tu interés. Puedes actualizar tus preferencias o darte de
              baja en cualquier momento.
            </p>

            {!user ? (
              <p className="oe-community__auth-note">
                Completa tus datos aquí mismo. Al enviar, te pediremos confirmar tu correo con
                Google para asociar y gestionar tus preferencias de forma segura.
              </p>
            ) : (
              <p className="oe-community__auth-note">
                Sesión iniciada como <strong>{user.email}</strong>.{' '}
                {mySubscriber
                  ? 'Ya tienes una suscripción registrada; guarda cambios para actualizarla.'
                  : 'Aún no estás suscrito al boletín.'}
              </p>
            )}

            <form
              ref={subFormRef}
              onSubmit={handleSubscribeSubmit}
              className="oe-community__form"
              aria-label="Formulario de suscripción al boletín"
            >
              <div className="oe-community__field">
                <label htmlFor="sub-name">
                  Nombre completo <span className="oe-community__req" aria-hidden="true">*</span>
                </label>
                <span id="sub-name-hint" className="hint oe-community__hint">
                  Entre 2 y 120 caracteres.
                </span>
                <input
                  id="sub-name"
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  aria-describedby="sub-name-hint"
                  data-error="sub-name-error"
                  className="oe-community__input"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                />
                <div id="sub-name-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>Ingresa tu nombre completo (mínimo 2 caracteres).</span>
                </div>
              </div>

              <div className="oe-community__field">
                <label htmlFor="sub-email">
                  Correo electrónico <span className="oe-community__req" aria-hidden="true">*</span>
                </label>
                <span id="sub-email-hint" className="hint oe-community__hint">
                  Formato: nombre@unmsm.edu.pe o correo personal.
                </span>
                <input
                  id="sub-email"
                  name="email"
                  type="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby="sub-email-hint"
                  data-error="sub-email-error"
                  className="oe-community__input"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                />
                <div id="sub-email-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>Ingresa un correo electrónico válido (ejemplo: usuario@correo.edu.pe).</span>
                </div>
              </div>

              <div className="oe-community__field">
                <label htmlFor="sub-affiliation">Afiliación o institución</label>
                <span id="sub-affiliation-hint" className="hint oe-community__hint">
                  Opcional. Facultad, entidad pública, centro de estudio o medio (máx. 120 caracteres).
                </span>
                <input
                  id="sub-affiliation"
                  name="affiliation"
                  type="text"
                  maxLength={120}
                  autoComplete="organization"
                  aria-describedby="sub-affiliation-hint"
                  data-error="sub-affiliation-error"
                  className="oe-community__input"
                  value={subAffiliation}
                  onChange={(e) => setSubAffiliation(e.target.value)}
                />
                <div id="sub-affiliation-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>La afiliación no debe superar los 120 caracteres.</span>
                </div>
              </div>

              <fieldset className="oe-community__fieldset" aria-describedby="sub-topics-hint">
                <legend className="oe-community__legend">
                  Temas de interés <span className="oe-community__req" aria-hidden="true">*</span>
                </legend>
                <span id="sub-topics-hint" className="hint oe-community__hint">
                  Selecciona al menos una línea temática del Observatorio.
                </span>
                <div className="oe-community__topics-grid">
                  {TOPIC_OPTIONS.map((topicId) => (
                    <label key={topicId} className="oe-community__check-card">
                      <input
                        type="checkbox"
                        name="topics"
                        value={topicId}
                        checked={subTopics.includes(topicId)}
                        onChange={() => toggleSubTopic(topicId)}
                      />
                      <span>{TOPIC_LABELS[topicId]}</span>
                    </label>
                  ))}
                </div>
                {subTopicError && (
                  <div
                    role="alert"
                    className="oe-community__error oe-community__error--always"
                  >
                    <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                    <span>{subTopicError}</span>
                  </div>
                )}
              </fieldset>

              {subFeedback && (
                <div
                  role={subFeedback.tone === 'success' ? 'status' : 'alert'}
                  className={`oe-community__feedback oe-community__feedback--${subFeedback.tone}`}
                >
                  {subFeedback.tone === 'success' ? (
                    <CheckCircle2 size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  ) : (
                    <AlertCircle size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  )}
                  <div>
                    <span>{subFeedback.text}</span>
                    {subFeedback.needsStandaloneBrowser && (
                      <div>
                        <a
                          href={getStandaloneUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="oe-community__ext-link"
                        >
                          <span>Abrir en navegador para iniciar sesión</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="oe-community__actions">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={subSubmitting}
                >
                  <Mail size={16} aria-hidden="true" />
                  <span>
                    {subSubmitting
                      ? 'Guardando...'
                      : mySubscriber
                        ? 'Actualizar preferencias'
                        : 'Suscribirme al boletín'}
                  </span>
                </button>

                {user && mySubscriber && !subConfirmCancel && (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={subSubmitting}
                    onClick={() => setSubConfirmCancel(true)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Cancelar suscripción</span>
                  </button>
                )}
              </div>

              {subConfirmCancel && (
                <div className="oe-community__confirm" role="group" aria-label="Confirmar cancelación">
                  <span>¿Confirmas cancelar tu suscripción al boletín?</span>
                  <button
                    type="button"
                    className="btn btn--danger"
                    disabled={subSubmitting}
                    onClick={handleCancelSubscription}
                  >
                    Sí, cancelar
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    disabled={subSubmitting}
                    onClick={() => setSubConfirmCancel(false)}
                  >
                    Mantener
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Contact / Press / Collaboration card */}
          <div className="oe-community__card oe-community__card--contact" id="contacto">
            <div className="oe-community__card-head">
              <div className="oe-community__card-title-wrap">
                <Send size={20} color="var(--data, #2e6f73)" aria-hidden="true" />
                <h3 className="oe-community__card-title">Contacto, Prensa y Colaboración</h3>
              </div>
            </div>
            <p className="oe-community__card-desc">
              Canal directo para consultas técnicas sobre publicaciones, solicitudes de prensa,
              coautorías y convocatorias estudiantiles.
            </p>

            {!user && (
              <p className="oe-community__auth-note">
                Redacta tu mensaje sin registro previo. Al enviarlo, podrás verificar tu cuenta con
                Google para hacer seguimiento al estado de tu solicitud.
              </p>
            )}

            <form
              ref={inqFormRef}
              onSubmit={handleInquirySubmit}
              className="oe-community__form"
              aria-label="Formulario de contacto, prensa y colaboración"
            >
              <fieldset className="oe-community__fieldset" aria-describedby="inq-type-hint">
                <legend className="oe-community__legend">
                  Tipo de solicitud <span className="oe-community__req" aria-hidden="true">*</span>
                </legend>
                <span id="inq-type-hint" className="hint oe-community__hint">
                  Selecciona el motivo principal para derivar tu mensaje.
                </span>
                <div className="oe-community__radios-grid">
                  {INQUIRY_TYPES.map((item) => (
                    <label key={item.id} className="oe-community__radio-card">
                      <input
                        type="radio"
                        name="inquiryType"
                        value={item.id}
                        checked={inqType === item.id}
                        onChange={() => setInqType(item.id)}
                      />
                      <span>
                        <span className="oe-community__radio-title">{item.label}</span>
                        <span className="oe-community__radio-desc">{item.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="oe-community__row-2">
                <div className="oe-community__field">
                  <label htmlFor="inq-name">
                    Nombre completo <span className="oe-community__req" aria-hidden="true">*</span>
                  </label>
                  <span id="inq-name-hint" className="hint oe-community__hint">
                    Entre 2 y 120 caracteres.
                  </span>
                  <input
                    id="inq-name"
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    aria-describedby="inq-name-hint"
                    data-error="inq-name-error"
                    className="oe-community__input"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                  />
                  <div id="inq-name-error" className="error-msg oe-community__error">
                    <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                    <span>Ingresa tu nombre completo (mínimo 2 caracteres).</span>
                  </div>
                </div>

                <div className="oe-community__field">
                  <label htmlFor="inq-email">
                    Correo electrónico <span className="oe-community__req" aria-hidden="true">*</span>
                  </label>
                  <span id="inq-email-hint" className="hint oe-community__hint">
                    Formato: nombre@medio.pe
                  </span>
                  <input
                    id="inq-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-describedby="inq-email-hint"
                    data-error="inq-email-error"
                    className="oe-community__input"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                  />
                  <div id="inq-email-error" className="error-msg oe-community__error">
                    <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                    <span>Ingresa un correo electrónico válido para responderte.</span>
                  </div>
                </div>
              </div>

              <div className="oe-community__field">
                <label htmlFor="inq-org">Organización, universidad o medio</label>
                <span id="inq-org-hint" className="hint oe-community__hint">
                  Opcional (máx. 160 caracteres).
                </span>
                <input
                  id="inq-org"
                  name="organization"
                  type="text"
                  maxLength={160}
                  autoComplete="organization"
                  aria-describedby="inq-org-hint"
                  data-error="inq-org-error"
                  className="oe-community__input"
                  value={inqOrg}
                  onChange={(e) => setInqOrg(e.target.value)}
                />
                <div id="inq-org-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>La organización no debe superar los 160 caracteres.</span>
                </div>
              </div>

              <div className="oe-community__field">
                <label htmlFor="inq-subject">
                  Asunto <span className="oe-community__req" aria-hidden="true">*</span>
                </label>
                <span id="inq-subject-hint" className="hint oe-community__hint">
                  Resume tu solicitud (4 a 160 caracteres).
                </span>
                <input
                  id="inq-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={4}
                  maxLength={160}
                  aria-describedby="inq-subject-hint"
                  data-error="inq-subject-error"
                  className="oe-community__input"
                  value={inqSubject}
                  onChange={(e) => setInqSubject(e.target.value)}
                />
                <div id="inq-subject-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>Escribe un asunto breve de entre 4 y 160 caracteres.</span>
                </div>
              </div>

              <div className="oe-community__field">
                <label htmlFor="inq-message">
                  Mensaje <span className="oe-community__req" aria-hidden="true">*</span>
                </label>
                <span id="inq-message-hint" className="hint oe-community__hint">
                  Incluye detalles, publicación de referencia o plazo (15 a 2500 caracteres).
                </span>
                <textarea
                  id="inq-message"
                  name="message"
                  required
                  minLength={15}
                  maxLength={2500}
                  aria-describedby="inq-message-hint"
                  data-error="inq-message-error"
                  className="oe-community__input oe-community__textarea"
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                />
                <div id="inq-message-error" className="error-msg oe-community__error">
                  <span role="img" aria-label="Error" className="oe-community__err-badge">!</span>
                  <span>El mensaje debe tener entre 15 y 2500 caracteres.</span>
                </div>
                <span className="oe-community__counter">{inqMessage.length} / 2500</span>
              </div>

              {inqFeedback && (
                <div
                  role={inqFeedback.tone === 'success' ? 'status' : 'alert'}
                  className={`oe-community__feedback oe-community__feedback--${inqFeedback.tone}`}
                >
                  {inqFeedback.tone === 'success' ? (
                    <CheckCircle2 size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  ) : (
                    <AlertCircle size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  )}
                  <div>
                    <span>{inqFeedback.text}</span>
                    {inqFeedback.needsStandaloneBrowser && (
                      <div>
                        <a
                          href={getStandaloneUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="oe-community__ext-link"
                        >
                          <span>Abrir en navegador para iniciar sesión</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="oe-community__actions">
                <button
                  type="submit"
                  className="btn btn--secondary"
                  disabled={inqSubmitting}
                >
                  <Send size={16} aria-hidden="true" />
                  <span>{inqSubmitting ? 'Enviando...' : 'Enviar solicitud'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
