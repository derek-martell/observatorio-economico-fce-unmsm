import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ObservatorioLogo } from './ObservatorioLogo';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  EVENT_KIND_LABELS,
  FIELD_LIMITS,
  INQUIRY_STATUS_LABELS,
  INQUIRY_TYPE_LABELS,
  TOPIC_LABELS,
  TOPIC_ORDER,
  type ChartPoint,
  type ChartType,
  type DataSourceOrg,
  type EditorRecord,
  type EventKind,
  type InquiryRecord,
  type InquiryStatus,
  type ObservatoryChart,
  type ObservatoryEvent,
  type OpenDataset,
  type Publication,
  type PublicationCategory,
  type PublishStatus,
  type SubscriberRecord,
  type TopicId,
} from '../types/observatory';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  getStandaloneUrl,
  isEmbeddedPreview,
} from '../lib/firebase';
import {
  deleteChart,
  deleteDataset,
  deleteEditor,
  deleteEvent,
  deleteInquiry,
  deleteMySubscriber,
  deletePublication,
  saveChart,
  saveDataset,
  saveEditor,
  saveEvent,
  savePublication,
  seedPilotDataAsAdmin,
  updateInquiryStatus,
} from '../lib/observatoryApi';
import { initFormA11y, installDialogLightDismiss } from '../lib/formA11y';

export interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isEditor: boolean;
  onSignIn: () => Promise<{
    user: User | null;
    needsStandaloneBrowser?: boolean;
    errorMessage?: string;
  }>;
  onSignOut: () => Promise<void>;
  mySubscriber: SubscriberRecord | null;
  onSubscriberChange: (sub: SubscriberRecord | null) => void;
  myInquiries: InquiryRecord[];
  publications: Publication[];
  charts: ObservatoryChart[];
  events: ObservatoryEvent[];
  datasets: OpenDataset[];
  subscribers: SubscriberRecord[];
  inquiries: InquiryRecord[];
  editors: EditorRecord[];
  adminError: string | null;
  onNotify: (text: string, tone: 'success' | 'error' | 'info') => void;
}

type AdminTabId =
  | 'publicaciones'
  | 'graficos'
  | 'eventos'
  | 'datos'
  | 'comunidad'
  | 'equipo';

const SOURCE_ORGS: DataSourceOrg[] = [
  'ENAHO-INEI',
  'BCRP',
  'MEF',
  'MTPE',
  'MIXTO',
];

const CHART_TYPE_LABELS: Record<ChartType, string> = {
  bar: 'Barras verticales',
  horizontal_bar: 'Barras horizontales',
  line: 'Línea temporal',
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, FIELD_LIMITS.slug);
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  // Neutralize spreadsheet formula injection when opened in Excel
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatUserError(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const raw = err.message || '';
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      const inner = (parsed.error || '').toLowerCase();
      if (inner.includes('permission') || inner.includes('insufficient')) {
        return 'No cuentas con permisos suficientes para completar esta acción.';
      }
      if (inner.includes('network') || inner.includes('offline') || inner.includes('unavailable')) {
        return 'No hay conexión disponible en este momento. Intenta nuevamente en unos segundos.';
      }
      return fallback;
    } catch {
      return fallback;
    }
  }
  const lower = raw.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'No cuentas con permisos suficientes para completar esta acción.';
  }
  if (lower.includes('firestore') || lower.includes('firebase')) {
    return fallback;
  }
  return raw || fallback;
}

function emptyPubForm(): {
  id: string;
  code: string;
  title: string;
  slug: string;
  subtitle: string;
  category: PublicationCategory;
  topic: TopicId;
  authorsText: string;
  advisor: string;
  publishedAt: string;
  summary: string;
  body: string;
  keyFindingsText: string;
  sources: string;
  suggestedCitation: string;
  pdfUrl: string;
  repoUrl: string;
  featured: boolean;
  status: PublishStatus;
} {
  return {
    id: '',
    code: 'OE-FCE-2026-',
    title: '',
    slug: '',
    subtitle: '',
    category: 'nota_coyuntura',
    topic: 'macro_finanzas',
    authorsText: '',
    advisor: '',
    publishedAt: todayIso(),
    summary: '',
    body: '',
    keyFindingsText: '',
    sources: '',
    suggestedCitation: '',
    pdfUrl: '',
    repoUrl: '',
    featured: false,
    status: 'draft',
  };
}

function emptyChartForm(): {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  topic: TopicId;
  chartType: ChartType;
  unit: string;
  source: string;
  series: { label: string; value: string; highlight: boolean }[];
  note: string;
  publishedAt: string;
  featured: boolean;
  status: PublishStatus;
} {
  return {
    id: '',
    number: 'Gráfico N.° ',
    title: '',
    subtitle: '',
    topic: 'macro_finanzas',
    chartType: 'bar',
    unit: '%',
    source: '',
    series: [
      { label: '2024', value: '0', highlight: false },
      { label: '2025', value: '0', highlight: true },
    ],
    note: '',
    publishedAt: todayIso(),
    featured: false,
    status: 'draft',
  };
}

function emptyEventForm(): {
  id: string;
  kind: EventKind;
  title: string;
  date: string;
  timeOrOutlet: string;
  speakerOrAuthor: string;
  summary: string;
  quote: string;
  externalUrl: string;
  status: PublishStatus;
} {
  return {
    id: '',
    kind: 'seminario',
    title: '',
    date: '',
    timeOrOutlet: '',
    speakerOrAuthor: '',
    summary: '',
    quote: '',
    externalUrl: '',
    status: 'draft',
  };
}

function emptyDatasetForm(): {
  id: string;
  code: string;
  title: string;
  sourceOrg: DataSourceOrg;
  toolsText: string;
  description: string;
  period: string;
  repoUrl: string;
  driveUrl: string;
  license: string;
  updatedLabel: string;
  status: PublishStatus;
} {
  return {
    id: '',
    code: 'OE-DATA-',
    title: '',
    sourceOrg: 'ENAHO-INEI',
    toolsText: 'R, Stata, Python',
    description: '',
    period: '2021–2025',
    repoUrl: '',
    driveUrl: '',
    license: 'CC BY 4.0',
    updatedLabel: 'Actualizado 2026',
    status: 'draft',
  };
}

function emptyEditorForm(): {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  area: string;
  active: boolean;
} {
  return {
    uid: '',
    email: '',
    displayName: '',
    role: 'Editor de área',
    area: 'Macro y Finanzas',
    active: true,
  };
}

function StatusTag({ status }: { status: PublishStatus }) {
  return (
    <span className={`tag ${status === 'published' ? 'tag--positive' : 'tag--warning'}`}>
      {status === 'published' ? 'Publicado' : 'Borrador'}
    </span>
  );
}

function InquiryStatusTag({ status }: { status: InquiryStatus }) {
  const cls =
    status === 'replied'
      ? 'tag--positive'
      : status === 'reviewed'
        ? 'tag--data'
        : 'tag--warning';
  return <span className={`tag ${cls}`}>{INQUIRY_STATUS_LABELS[status]}</span>;
}

export function AdminPanelModal({
  isOpen,
  onClose,
  user,
  isEditor,
  onSignIn,
  onSignOut,
  mySubscriber,
  onSubscriberChange,
  myInquiries,
  publications,
  charts,
  events,
  datasets,
  subscribers,
  inquiries,
  editors,
  adminError,
  onNotify,
}: AdminPanelModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Partial<Record<AdminTabId, HTMLButtonElement | null>>>({});
  const pubFormRef = useRef<HTMLFormElement>(null);
  const chartFormRef = useRef<HTMLFormElement>(null);
  const eventFormRef = useRef<HTMLFormElement>(null);
  const datasetFormRef = useRef<HTMLFormElement>(null);
  const editorFormRef = useRef<HTMLFormElement>(null);

  const isBootstrapAdmin = Boolean(
    user?.emailVerified && user?.email === BOOTSTRAP_ADMIN_EMAIL,
  );

  const [activeTab, setActiveTab] = useState<AdminTabId>('publicaciones');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsStandalone, setNeedsStandalone] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [panelSuccess, setPanelSuccess] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  // Forms visibility & data
  const [pubSearch, setPubSearch] = useState('');
  const [showPubForm, setShowPubForm] = useState(false);
  const [pubSlugTouched, setPubSlugTouched] = useState(false);
  const [pubForm, setPubForm] = useState(emptyPubForm);

  const [showChartForm, setShowChartForm] = useState(false);
  const [chartForm, setChartForm] = useState(emptyChartForm);

  const [showEventForm, setShowEventForm] = useState(false);
  const [eventForm, setEventForm] = useState(emptyEventForm);

  const [showDatasetForm, setShowDatasetForm] = useState(false);
  const [datasetForm, setDatasetForm] = useState(emptyDatasetForm);

  const [showEditorForm, setShowEditorForm] = useState(false);
  const [editorForm, setEditorForm] = useState(emptyEditorForm);
  const [confirmSeed, setConfirmSeed] = useState(false);

  // Reset tab if bootstrap-admin tab becomes hidden
  useEffect(() => {
    if (activeTab === 'equipo' && !isBootstrapAdmin) {
      setActiveTab('publicaciones');
    }
  }, [activeTab, isBootstrapAdmin]);

  // Open / close native dialog
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setPanelError(null);
      setPanelSuccess(null);
      setAuthError(null);
      setConfirmDeleteKey(null);
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Wire light dismiss & native close event sync
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cleanupLightDismiss = installDialogLightDismiss(dialog);
    const handleNativeClose = () => {
      onClose();
    };
    dialog.addEventListener('close', handleNativeClose);
    return () => {
      cleanupLightDismiss();
      dialog.removeEventListener('close', handleNativeClose);
    };
  }, [onClose]);

  // Wire form a11y for every mounted CMS form
  const mountedFormKey = `${activeTab}:${showPubForm}:${showChartForm}:${showEventForm}:${showDatasetForm}:${showEditorForm}`;
  useEffect(() => {
    if (!isOpen || !isEditor) return;
    const refs = [
      pubFormRef.current,
      chartFormRef.current,
      eventFormRef.current,
      datasetFormRef.current,
      editorFormRef.current,
    ];
    const cleanups = refs
      .filter((el): el is HTMLFormElement => el !== null)
      .map((el) => initFormA11y(el));
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [isOpen, isEditor, mountedFormKey]);

  const tabs = useMemo(() => {
    const list: { id: AdminTabId; label: string; count: number; icon: typeof FileText }[] = [
      { id: 'publicaciones', label: 'Publicaciones', count: publications.length, icon: FileText },
      { id: 'graficos', label: 'Gráficos', count: charts.length, icon: BarChart3 },
      { id: 'eventos', label: 'Eventos y Medios', count: events.length, icon: Calendar },
      { id: 'datos', label: 'Datos Abiertos', count: datasets.length, icon: Database },
      { id: 'comunidad', label: 'Comunidad', count: subscribers.length + inquiries.length, icon: Users },
    ];
    if (isBootstrapAdmin) {
      list.push({ id: 'equipo', label: 'Equipo Editor', count: editors.length, icon: ShieldCheck });
    }
    return list;
  }, [
    publications.length,
    charts.length,
    events.length,
    datasets.length,
    subscribers.length,
    inquiries.length,
    editors.length,
    isBootstrapAdmin,
  ]);

  const selectTab = (tabId: AdminTabId, shouldFocus = false) => {
    setActiveTab(tabId);
    setPanelError(null);
    setPanelSuccess(null);
    setConfirmDeleteKey(null);
    const btn = tabRefs.current[tabId];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (shouldFocus) btn.focus();
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      selectTab(tabs[nextIdx].id, true);
    }
  };

  const handleLoginClick = async () => {
    setAuthBusy(true);
    setAuthError(null);
    setNeedsStandalone(false);
    try {
      const res = await onSignIn();
      if (!res.user) {
        setAuthError(
          res.errorMessage || 'No fue posible completar el inicio de sesión.',
        );
        setNeedsStandalone(Boolean(res.needsStandaloneBrowser || isEmbeddedPreview()));
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      onNotify('Código de cuenta copiado.', 'info');
      window.setTimeout(() => setCopiedUid(false), 2500);
    } catch {
      onNotify('No fue posible copiar automáticamente.', 'error');
    }
  };

  const handleCancelMySub = async () => {
    if (!user) return;
    setBusyKey('cancel-my-sub');
    setPanelError(null);
    try {
      await deleteMySubscriber(user.uid);
      onSubscriberChange(null);
      setConfirmDeleteKey(null);
      setPanelSuccess('Tu suscripción al boletín fue cancelada.');
      onNotify('Suscripción cancelada.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos cancelar la suscripción.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Publications ---
  const filteredPublications = useMemo(() => {
    const q = pubSearch.trim().toLowerCase();
    if (!q) return publications;
    return publications.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.authors.some((a) => a.toLowerCase().includes(q)),
    );
  }, [publications, pubSearch]);

  const startEditPub = (pub: Publication) => {
    setPubForm({
      id: pub.id,
      code: pub.code,
      title: pub.title,
      slug: pub.slug,
      subtitle: pub.subtitle,
      category: pub.category,
      topic: pub.topic,
      authorsText: pub.authors.join(', '),
      advisor: pub.advisor || '',
      publishedAt: pub.publishedAt,
      summary: pub.summary,
      body: pub.body,
      keyFindingsText: pub.keyFindings.join('\n'),
      sources: pub.sources,
      suggestedCitation: pub.suggestedCitation,
      pdfUrl: pub.pdfUrl || '',
      repoUrl: pub.repoUrl || '',
      featured: pub.featured,
      status: pub.status,
    });
    setPubSlugTouched(true);
    setShowPubForm(true);
    setPanelError(null);
    setPanelSuccess(null);
  };

  const handleSavePub = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const authors = pubForm.authorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (authors.length === 0) {
      setPanelError('Ingresa al menos un autor separado por comas.');
      return;
    }
    const keyFindings = pubForm.keyFindingsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const id = pubForm.id || makeId('pub');
    const existing = publications.find((p) => p.id === id);
    const payload: Publication = {
      id,
      code: pubForm.code.trim(),
      title: pubForm.title.trim(),
      slug: (pubForm.slug.trim() || slugify(pubForm.title)).slice(0, FIELD_LIMITS.slug),
      subtitle: pubForm.subtitle.trim(),
      category: pubForm.category,
      topic: pubForm.topic,
      authors,
      advisor: pubForm.advisor.trim() || undefined,
      publishedAt: pubForm.publishedAt.trim(),
      summary: pubForm.summary.trim(),
      body: pubForm.body.trim(),
      keyFindings,
      sources: pubForm.sources.trim(),
      suggestedCitation: pubForm.suggestedCitation.trim(),
      pdfUrl: pubForm.pdfUrl.trim() || undefined,
      repoUrl: pubForm.repoUrl.trim() || undefined,
      featured: pubForm.featured,
      status: pubForm.status,
      ownerId: existing?.ownerId || user.uid,
    };

    setBusyKey('save-pub');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await savePublication(payload, user.uid);
      setShowPubForm(false);
      setPubForm(emptyPubForm());
      setPanelSuccess('Publicación guardada correctamente.');
      onNotify('Publicación guardada.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos guardar la publicación.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleTogglePubStatus = async (pub: Publication) => {
    if (!user) return;
    setBusyKey(`toggle-pub-${pub.id}`);
    setPanelError(null);
    try {
      const nextStatus: PublishStatus =
        pub.status === 'published' ? 'draft' : 'published';
      await savePublication({ ...pub, status: nextStatus }, user.uid);
      onNotify(
        nextStatus === 'published'
          ? 'Publicación visible en el portal.'
          : 'Publicación movida a borrador.',
        'info',
      );
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos cambiar el estado.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeletePub = async (id: string) => {
    setBusyKey(`del-pub-${id}`);
    setPanelError(null);
    try {
      await deletePublication(id);
      setConfirmDeleteKey(null);
      setPanelSuccess('Publicación eliminada.');
      onNotify('Publicación eliminada.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos eliminar la publicación.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Charts ---
  const startEditChart = (chart: ObservatoryChart) => {
    setChartForm({
      id: chart.id,
      number: chart.number,
      title: chart.title,
      subtitle: chart.subtitle,
      topic: chart.topic,
      chartType: chart.chartType,
      unit: chart.unit,
      source: chart.source,
      series:
        chart.series.length > 0
          ? chart.series.map((pt) => ({
              label: pt.label,
              value: String(pt.value),
              highlight: Boolean(pt.highlight),
            }))
          : [{ label: '', value: '0', highlight: false }],
      note: chart.note,
      publishedAt: chart.publishedAt,
      featured: chart.featured,
      status: chart.status,
    });
    setShowChartForm(true);
    setPanelError(null);
    setPanelSuccess(null);
  };

  const handleSaveChart = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const series: ChartPoint[] = [];
    for (const row of chartForm.series) {
      const label = row.label.trim();
      const num = Number(row.value);
      if (!label || !Number.isFinite(num)) {
        setPanelError('Cada punto de la serie debe tener etiqueta y valor numérico válido.');
        return;
      }
      series.push(row.highlight ? { label, value: num, highlight: true } : { label, value: num });
    }
    if (series.length < 2) {
      setPanelError('Agrega al menos 2 puntos en la serie de datos.');
      return;
    }

    const id = chartForm.id || makeId('chart');
    const existing = charts.find((c) => c.id === id);
    const payload: ObservatoryChart = {
      id,
      number: chartForm.number.trim(),
      title: chartForm.title.trim(),
      subtitle: chartForm.subtitle.trim(),
      topic: chartForm.topic,
      chartType: chartForm.chartType,
      unit: chartForm.unit.trim(),
      source: chartForm.source.trim(),
      series,
      note: chartForm.note.trim(),
      publishedAt: chartForm.publishedAt.trim(),
      featured: chartForm.featured,
      status: chartForm.status,
      ownerId: existing?.ownerId || user.uid,
    };

    setBusyKey('save-chart');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await saveChart(payload, user.uid);
      setShowChartForm(false);
      setChartForm(emptyChartForm());
      setPanelSuccess('Gráfico guardado correctamente.');
      onNotify('Gráfico guardado.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos guardar el gráfico.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleChartStatus = async (chart: ObservatoryChart) => {
    if (!user) return;
    setBusyKey(`toggle-chart-${chart.id}`);
    setPanelError(null);
    try {
      const nextStatus: PublishStatus =
        chart.status === 'published' ? 'draft' : 'published';
      await saveChart({ ...chart, status: nextStatus }, user.uid);
      onNotify(
        nextStatus === 'published' ? 'Gráfico publicado.' : 'Gráfico movido a borrador.',
        'info',
      );
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos actualizar el gráfico.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteChart = async (id: string) => {
    setBusyKey(`del-chart-${id}`);
    setPanelError(null);
    try {
      await deleteChart(id);
      setConfirmDeleteKey(null);
      setPanelSuccess('Gráfico eliminado.');
      onNotify('Gráfico eliminado.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos eliminar el gráfico.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Events ---
  const startEditEvent = (ev: ObservatoryEvent) => {
    setEventForm({
      id: ev.id,
      kind: ev.kind,
      title: ev.title,
      date: ev.date,
      timeOrOutlet: ev.timeOrOutlet,
      speakerOrAuthor: ev.speakerOrAuthor,
      summary: ev.summary,
      quote: ev.quote || '',
      externalUrl: ev.externalUrl || '',
      status: ev.status,
    });
    setShowEventForm(true);
    setPanelError(null);
    setPanelSuccess(null);
  };

  const handleSaveEvent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const id = eventForm.id || makeId('event');
    const existing = events.find((ev) => ev.id === id);
    const payload: ObservatoryEvent = {
      id,
      kind: eventForm.kind,
      title: eventForm.title.trim(),
      date: eventForm.date.trim(),
      timeOrOutlet: eventForm.timeOrOutlet.trim(),
      speakerOrAuthor: eventForm.speakerOrAuthor.trim(),
      summary: eventForm.summary.trim(),
      quote: eventForm.quote.trim() || undefined,
      externalUrl: eventForm.externalUrl.trim() || undefined,
      status: eventForm.status,
      ownerId: existing?.ownerId || user.uid,
    };

    setBusyKey('save-event');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await saveEvent(payload, user.uid);
      setShowEventForm(false);
      setEventForm(emptyEventForm());
      setPanelSuccess('Registro de agenda o prensa guardado.');
      onNotify('Evento o aparición en prensa guardado.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos guardar el registro.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleEventStatus = async (ev: ObservatoryEvent) => {
    if (!user) return;
    setBusyKey(`toggle-event-${ev.id}`);
    setPanelError(null);
    try {
      const nextStatus: PublishStatus =
        ev.status === 'published' ? 'draft' : 'published';
      await saveEvent({ ...ev, status: nextStatus }, user.uid);
      onNotify(
        nextStatus === 'published' ? 'Registro publicado.' : 'Registro en borrador.',
        'info',
      );
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos actualizar el estado.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    setBusyKey(`del-event-${id}`);
    setPanelError(null);
    try {
      await deleteEvent(id);
      setConfirmDeleteKey(null);
      setPanelSuccess('Registro eliminado.');
      onNotify('Registro eliminado.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos eliminar el registro.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Datasets ---
  const startEditDataset = (ds: OpenDataset) => {
    setDatasetForm({
      id: ds.id,
      code: ds.code,
      title: ds.title,
      sourceOrg: ds.sourceOrg,
      toolsText: ds.tools.join(', '),
      description: ds.description,
      period: ds.period,
      repoUrl: ds.repoUrl,
      driveUrl: ds.driveUrl || '',
      license: ds.license,
      updatedLabel: ds.updatedLabel,
      status: ds.status,
    });
    setShowDatasetForm(true);
    setPanelError(null);
    setPanelSuccess(null);
  };

  const handleSaveDataset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const tools = datasetForm.toolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const id = datasetForm.id || makeId('data');
    const existing = datasets.find((d) => d.id === id);
    const payload: OpenDataset = {
      id,
      code: datasetForm.code.trim(),
      title: datasetForm.title.trim(),
      sourceOrg: datasetForm.sourceOrg,
      tools: tools.length > 0 ? tools : ['Excel'],
      description: datasetForm.description.trim(),
      period: datasetForm.period.trim(),
      repoUrl: datasetForm.repoUrl.trim(),
      driveUrl: datasetForm.driveUrl.trim() || undefined,
      license: datasetForm.license.trim(),
      updatedLabel: datasetForm.updatedLabel.trim(),
      status: datasetForm.status,
      ownerId: existing?.ownerId || user.uid,
    };

    setBusyKey('save-dataset');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await saveDataset(payload, user.uid);
      setShowDatasetForm(false);
      setDatasetForm(emptyDatasetForm());
      setPanelSuccess('Conjunto de datos guardado correctamente.');
      onNotify('Datos abiertos actualizados.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos guardar el conjunto de datos.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleDatasetStatus = async (ds: OpenDataset) => {
    if (!user) return;
    setBusyKey(`toggle-ds-${ds.id}`);
    setPanelError(null);
    try {
      const nextStatus: PublishStatus =
        ds.status === 'published' ? 'draft' : 'published';
      await saveDataset({ ...ds, status: nextStatus }, user.uid);
      onNotify(
        nextStatus === 'published' ? 'Conjunto publicado.' : 'Conjunto en borrador.',
        'info',
      );
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos cambiar el estado.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteDataset = async (id: string) => {
    setBusyKey(`del-ds-${id}`);
    setPanelError(null);
    try {
      await deleteDataset(id);
      setConfirmDeleteKey(null);
      setPanelSuccess('Conjunto de datos eliminado.');
      onNotify('Conjunto de datos eliminado.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos eliminar el conjunto.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Community ---
  const handleExportSubscribersCsv = () => {
    const header = ['Nombre', 'Correo', 'Afiliacion', 'Temas', 'Estado'];
    const rows = subscribers.map((s) => [
      s.fullName,
      s.email,
      s.affiliation,
      s.topics.map((t) => TOPIC_LABELS[t] || t).join('; '),
      s.active ? 'Activo' : 'Inactivo',
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
        .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suscriptores-observatorio-fce-${todayIso()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Listado CSV exportado.', 'success');
  };

  const handleInquiryStatusChange = async (id: string, status: InquiryStatus) => {
    setBusyKey(`inq-status-${id}`);
    setPanelError(null);
    try {
      await updateInquiryStatus(id, status);
      onNotify(`Estado actualizado a «${INQUIRY_STATUS_LABELS[status]}».`, 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos actualizar la consulta.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setBusyKey(`del-inq-${id}`);
    setPanelError(null);
    try {
      await deleteInquiry(id);
      setConfirmDeleteKey(null);
      onNotify('Consulta eliminada.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos eliminar la consulta.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Editors (Bootstrap admin only) ---
  const handleSaveEditor = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !isBootstrapAdmin) return;
    const payload: EditorRecord = {
      uid: editorForm.uid.trim(),
      email: editorForm.email.trim().toLowerCase(),
      displayName: editorForm.displayName.trim(),
      role: editorForm.role.trim(),
      area: editorForm.area.trim(),
      active: editorForm.active,
      addedBy: user.uid,
    };
    setBusyKey('save-editor');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await saveEditor(payload, user.uid);
      setShowEditorForm(false);
      setEditorForm(emptyEditorForm());
      setPanelSuccess('Editor guardado en el equipo autorizado.');
      onNotify('Equipo editor actualizado.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos guardar el registro del editor.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleEditor = async (ed: EditorRecord) => {
    if (!user) return;
    setBusyKey(`toggle-ed-${ed.uid}`);
    setPanelError(null);
    try {
      await saveEditor({ ...ed, active: !ed.active }, user.uid);
      onNotify(
        !ed.active ? 'Acceso editorial habilitado.' : 'Acceso editorial suspendido.',
        'info',
      );
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos actualizar el acceso.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteEditor = async (uid: string) => {
    setBusyKey(`del-ed-${uid}`);
    setPanelError(null);
    try {
      await deleteEditor(uid);
      setConfirmDeleteKey(null);
      setPanelSuccess('Miembro retirado del equipo editor.');
      onNotify('Miembro retirado.', 'info');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos retirar al miembro.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleSeedPilot = async () => {
    if (!user || !isBootstrapAdmin) return;
    setBusyKey('seed-pilot');
    setPanelError(null);
    setPanelSuccess(null);
    try {
      await seedPilotDataAsAdmin(user.uid);
      setConfirmSeed(false);
      setPanelSuccess(
        'Contenido piloto cargado correctamente (publicaciones, gráficos, eventos y datos abiertos).',
      );
      onNotify('Contenido piloto cargado.', 'success');
    } catch (err) {
      setPanelError(
        formatUserError(err, 'No pudimos cargar el contenido piloto.'),
      );
    } finally {
      setBusyKey(null);
    }
  };

  const goToNewsletter = () => {
    onClose();
    window.setTimeout(() => {
      document.getElementById('boletin')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="admin-modal-title"
      className="modal-dialog modal-dialog--wide oe-admin-dialog"
    >
      <style>{`
        .oe-admin-dialog {
          max-block-size: min(92dvh, 56rem);
        }
        .oe-admin-header-copy {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-inline-size: 0;
        }
        .oe-admin-header-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
          font-size: var(--text-xs);
          color: var(--ink-muted);
        }
        .oe-admin-header-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-shrink: 0;
        }
        .oe-admin-login {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1rem;
          padding: clamp(2rem, 4vw, 3.25rem) clamp(1rem, 3vw, 2.5rem);
          max-inline-size: 32rem;
          margin-inline: auto;
        }
        .oe-admin-monogram {
          inline-size: 3.5rem;
          block-size: 3.5rem;
          border-radius: var(--radius-sm);
          background: var(--brand);
          color: var(--ink-inverse);
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-weight: 700;
          font-size: 1.35rem;
          letter-spacing: 0.04em;
        }
        .oe-admin-tablist {
          display: flex;
          flex-wrap: nowrap;
          overflow-x: auto;
          scroll-snap-type: inline proximity;
          gap: 0.25rem;
          border-block-end: 1px solid var(--line);
          padding-inline: var(--space-6);
          background: var(--paper);
          scrollbar-width: thin;
        }
        .oe-admin-tab {
          position: relative;
          flex: none;
          scroll-snap-align: start;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          min-block-size: 2.875rem;
          padding: 0.65rem 0.9rem;
          border: 0;
          background: transparent;
          color: var(--ink-muted);
          font-size: var(--text-sm);
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
        }
        .oe-admin-tab:hover {
          color: var(--ink);
          background: rgba(27, 36, 48, 0.04);
        }
        .oe-admin-tab[aria-selected='true'] {
          color: var(--brand);
        }
        .oe-admin-tab[aria-selected='true']::after {
          content: '';
          position: absolute;
          inset: auto 0 0;
          border-block-end: 3px solid var(--brand);
        }
        .oe-admin-tab-count {
          font-size: 0.72rem;
          font-variant-numeric: tabular-nums;
          padding: 0.1rem 0.4rem;
          border-radius: var(--radius-pill);
          background: var(--surface-tint);
          color: var(--ink-muted);
        }
        .oe-admin-tab[aria-selected='true'] .oe-admin-tab-count {
          background: var(--brand-tint);
          color: var(--brand);
        }
        .oe-admin-panel-inner {
          padding: var(--space-6);
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }
        .oe-admin-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-3);
        }
        .oe-admin-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .oe-admin-item {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: var(--space-3) var(--space-4);
          padding: var(--space-4);
          border: 1px solid var(--line);
          border-radius: var(--radius-md);
          background: var(--surface);
        }
        .oe-admin-item__main {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          flex: 1 1 18rem;
          min-inline-size: 0;
        }
        .oe-admin-item__meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.45rem;
        }
        .oe-admin-item__title {
          font-family: var(--font-serif);
          font-size: 1.05rem;
          font-weight: 600;
          line-height: 1.3;
          color: var(--ink);
          margin: 0;
        }
        .oe-admin-item__sub {
          font-size: var(--text-xs);
          color: var(--ink-muted);
          line-height: 1.45;
        }
        .oe-admin-item__actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem;
        }
        .oe-admin-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          padding: var(--space-5);
          border: 1px solid var(--line-strong);
          border-block-start: 3px solid var(--brand);
          border-radius: var(--radius-md);
          background: var(--paper);
        }
        .oe-admin-form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
          gap: var(--space-4);
        }
        .oe-admin-series-row {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr) auto auto;
          gap: 0.5rem;
          align-items: center;
        }
        .oe-admin-uid-box {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
          padding: 0.55rem 0.75rem;
          border: 1px solid var(--line);
          border-radius: var(--radius-sm);
          background: var(--paper);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          word-break: break-all;
        }
        @media (max-width: 600px) {
          .oe-admin-tablist {
            padding-inline: var(--space-4);
          }
          .oe-admin-panel-inner {
            padding: var(--space-4);
          }
          .oe-admin-series-row {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>

      <div className="modal-header">
        <div className="oe-admin-header-copy">
          <h2 id="admin-modal-title" style={{ fontSize: 'var(--text-xl)' }}>
            {!user
              ? 'Acceso al Panel Editorial'
              : isEditor
                ? 'Panel Editorial · Observatorio FCE'
                : 'Mi cuenta'}
          </h2>
          {user && (
            <div className="oe-admin-header-meta">
              <span>{user.displayName || user.email}</span>
              <span className={`tag ${isEditor ? 'tag--brand' : 'tag--neutral'}`}>
                {isBootstrapAdmin
                  ? 'Dirección editorial'
                  : isEditor
                    ? 'Equipo editor'
                    : 'Lector registrado'}
              </span>
            </div>
          )}
        </div>
        <div className="oe-admin-header-actions">
          {user && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void onSignOut()}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Salir</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            onClick={onClose}
            aria-label="Cerrar panel"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* View 1: Unauthenticated login */}
      {!user && (
        <div className="modal-body">
          <div className="oe-admin-login">
            <ObservatorioLogo size={56} ariaHidden style={{ marginInline: 'auto' }} />
            <h3>Observatorio Económico FCE-UNMSM</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: 'var(--text-sm)' }}>
              Inicia sesión con tu cuenta de Google para gestionar tus preferencias del boletín,
              revisar tus consultas enviadas o acceder a las herramientas de publicación si formas
              parte del equipo editorial autorizado.
            </p>

            {(authError || isEmbeddedPreview()) && (
              <div className="alert alert--warning" role="alert" style={{ textAlign: 'start', inlineSize: '100%' }}>
                <AlertCircle size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                <div>
                  <p style={{ margin: 0 }}>
                    {authError ||
                      'Si la ventana emergente de acceso no se abre en esta vista integrada, abre el portal en una pestaña independiente.'}
                  </p>
                  {(needsStandalone || isEmbeddedPreview()) && (
                    <a
                      href={getStandaloneUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.45rem', fontWeight: 600, color: 'inherit' }}
                    >
                      <span>Abrir en navegador para iniciar sesión</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={handleLoginClick}
              disabled={authBusy}
            >
              <span>{authBusy ? 'Conectando...' : 'Ingresar con Google'}</span>
            </button>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-subtle)' }}>
              No se utilizan contraseñas propias ni registros paralelos.
            </p>
          </div>
        </div>
      )}

      {/* View 2: Signed in non-editor account */}
      {user && !isEditor && (
        <div className="modal-body">
          {panelError && (
            <div className="alert alert--error" role="alert">
              <AlertCircle size={18} style={{ flex: 'none' }} aria-hidden="true" />
              <span>{panelError}</span>
            </div>
          )}
          {panelSuccess && (
            <div className="alert alert--success" role="status">
              <CheckCircle2 size={18} style={{ flex: 'none' }} aria-hidden="true" />
              <span>{panelSuccess}</span>
            </div>
          )}

          <div className="alert alert--info">
            <ShieldCheck size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
            <div>
              La edición y publicación de contenidos está restringida a miembros autorizados del
              equipo editorial del Observatorio. Si integras el equipo, comparte tu código de
              cuenta con la dirección editorial.
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 'var(--text-lg)' }}>Identificación de tu cuenta</h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
              Correo verificado: <strong>{user.email}</strong>
            </p>
            <div className="oe-admin-uid-box">
              <span style={{ flex: '1 1 auto' }}>{user.uid}</span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleCopyUid}
              >
                {copiedUid ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copiedUid ? 'Copiado' : 'Copiar código'}</span>
              </button>
            </div>
          </div>

          <div className="card card--accent">
            <div className="oe-admin-toolbar">
              <h3 style={{ fontSize: 'var(--text-lg)' }}>Suscripción al boletín</h3>
              {mySubscriber ? (
                <span className="tag tag--positive">
                  {mySubscriber.active ? 'Activa' : 'En pausa'}
                </span>
              ) : (
                <span className="tag tag--neutral">No suscrito</span>
              )}
            </div>
            {mySubscriber ? (
              <>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                  {mySubscriber.fullName} · {mySubscriber.email}
                  {mySubscriber.affiliation ? ` (${mySubscriber.affiliation})` : ''}
                </p>
                <div className="tag-list">
                  {mySubscriber.topics.map((t) => (
                    <span key={t} className="tag tag--brand">
                      {TOPIC_LABELS[t]}
                    </span>
                  ))}
                </div>
                <div className="oe-admin-item__actions">
                  <button type="button" className="btn btn--secondary btn--sm" onClick={goToNewsletter}>
                    Editar preferencias
                  </button>
                  {confirmDeleteKey === 'my-sub' ? (
                    <>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        disabled={busyKey === 'cancel-my-sub'}
                        onClick={handleCancelMySub}
                      >
                        Confirmar baja
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setConfirmDeleteKey(null)}
                      >
                        Mantener
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setConfirmDeleteKey('my-sub')}
                    >
                      Cancelar suscripción
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                  Aún no te has suscrito al boletín semanal de publicaciones y gráficos.
                </p>
                <div>
                  <button type="button" className="btn btn--primary btn--sm" onClick={goToNewsletter}>
                    Ir al formulario de suscripción
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="card card--accent-data">
            <h3 style={{ fontSize: 'var(--text-lg)' }}>Mis consultas enviadas ({myInquiries.length})</h3>
            {myInquiries.length === 0 ? (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                No has enviado solicitudes de consulta, prensa o colaboración con esta cuenta.
              </p>
            ) : (
              <div className="oe-admin-list">
                {myInquiries.map((inq) => (
                  <article key={inq.id} className="oe-admin-item">
                    <div className="oe-admin-item__main">
                      <div className="oe-admin-item__meta">
                        <InquiryStatusTag status={inq.status} />
                        <span className="tag tag--neutral">{INQUIRY_TYPE_LABELS[inq.inquiryType]}</span>
                        {inq.createdAt && (
                          <span className="oe-admin-item__sub">{inq.createdAt.slice(0, 10)}</span>
                        )}
                      </div>
                      <h4 className="oe-admin-item__title">{inq.subject}</h4>
                      <p className="oe-admin-item__sub" style={{ color: 'var(--ink)' }}>
                        {inq.message}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* View 3: Authenticated Editorial CMS */}
      {user && isEditor && (
        <>
          <div
            role="tablist"
            aria-label="Secciones del panel editorial"
            className="oe-admin-tablist"
          >
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`admin-tab-${tab.id}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className="oe-admin-tab"
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span className="oe-admin-tab-count">{tab.count}</span>
                </button>
              );
            })}
          </div>

          {/* Alerts shared across tabs */}
          {(adminError || panelError || panelSuccess) && (
            <div style={{ paddingInline: 'var(--space-6)', paddingBlockStart: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(adminError || panelError) && (
                <div className="alert alert--error" role="alert">
                  <AlertCircle size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  <span>{panelError || adminError}</span>
                </div>
              )}
              {panelSuccess && (
                <div className="alert alert--success" role="status">
                  <CheckCircle2 size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
                  <span>{panelSuccess}</span>
                </div>
              )}
            </div>
          )}

          {/* Tab Panel: Publicaciones */}
          <div
            role="tabpanel"
            aria-labelledby="admin-tab-publicaciones"
            hidden={activeTab !== 'publicaciones'}
          >
            <div className="oe-admin-panel-inner">
              <div className="oe-admin-toolbar">
                <input
                  type="search"
                  className="input"
                  style={{ maxInlineSize: '20rem' }}
                  placeholder="Buscar por código, título o autor..."
                  aria-label="Buscar publicaciones en el panel"
                  value={pubSearch}
                  onChange={(e) => setPubSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    if (showPubForm && !pubForm.id) {
                      setShowPubForm(false);
                    } else {
                      setPubForm(emptyPubForm());
                      setPubSlugTouched(false);
                      setShowPubForm(true);
                    }
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{showPubForm && !pubForm.id ? 'Cerrar formulario' : 'Nueva publicación'}</span>
                </button>
              </div>

              {showPubForm && (
                <form ref={pubFormRef} onSubmit={handleSavePub} className="oe-admin-form">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>
                    {pubForm.id ? 'Editar publicación' : 'Nueva publicación'}
                  </h3>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="pub-code">Código de serie *</label>
                      <span id="pub-code-hint" className="hint">Nomenclatura fija, ej. OE-FCE-2026-07 (máx. 32).</span>
                      <input
                        id="pub-code"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.code}
                        aria-describedby="pub-code-hint"
                        data-error="pub-code-err"
                        value={pubForm.code}
                        onChange={(e) => setPubForm({ ...pubForm, code: e.target.value })}
                      />
                      <div id="pub-code-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa un código válido (máx. 32 caracteres).</div>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-date">Fecha de publicación *</label>
                      <span id="pub-date-hint" className="hint">Formato AAAA-MM-DD.</span>
                      <input
                        id="pub-date"
                        type="date"
                        required
                        aria-describedby="pub-date-hint"
                        data-error="pub-date-err"
                        value={pubForm.publishedAt}
                        onChange={(e) => setPubForm({ ...pubForm, publishedAt: e.target.value })}
                      />
                      <div id="pub-date-err" className="error-msg"><span role="img" aria-label="Error">!</span> Selecciona la fecha de publicación.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-cat">Categoría *</label>
                      <span className="hint">Tipo de documento editorial.</span>
                      <select
                        id="pub-cat"
                        value={pubForm.category}
                        onChange={(e) => setPubForm({ ...pubForm, category: e.target.value as PublicationCategory })}
                      >
                        {CATEGORY_ORDER.map((c) => (
                          <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-topic">Eje temático *</label>
                      <span className="hint">Línea de investigación principal.</span>
                      <select
                        id="pub-topic"
                        value={pubForm.topic}
                        onChange={(e) => setPubForm({ ...pubForm, topic: e.target.value as TopicId })}
                      >
                        {TOPIC_ORDER.map((t) => (
                          <option key={t} value={t}>{TOPIC_LABELS[t]}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="pub-title">Título *</label>
                    <span id="pub-title-hint" className="hint">Titular editorial claro y preciso (máx. 200 caracteres).</span>
                    <input
                      id="pub-title"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.title}
                      aria-describedby="pub-title-hint"
                      data-error="pub-title-err"
                      value={pubForm.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setPubForm((prev) => ({
                          ...prev,
                          title,
                          slug: pubSlugTouched ? prev.slug : slugify(title),
                        }));
                      }}
                    />
                    <div id="pub-title-err" className="error-msg"><span role="img" aria-label="Error">!</span> El título es obligatorio (máx. 200 caracteres).</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="pub-slug">Identificador de ruta (slug) *</label>
                      <span id="pub-slug-hint" className="hint">Minúsculas y guiones, máx. 120 caracteres.</span>
                      <input
                        id="pub-slug"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.slug}
                        aria-describedby="pub-slug-hint"
                        data-error="pub-slug-err"
                        value={pubForm.slug}
                        onChange={(e) => {
                          setPubSlugTouched(true);
                          setPubForm({ ...pubForm, slug: e.target.value });
                        }}
                      />
                      <div id="pub-slug-err" className="error-msg"><span role="img" aria-label="Error">!</span> Define un slug válido (máx. 120 caracteres).</div>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-status">Estado de publicación</label>
                      <span className="hint">Solo las publicaciones en estado «Publicado» son visibles al público.</span>
                      <select
                        id="pub-status"
                        value={pubForm.status}
                        onChange={(e) => setPubForm({ ...pubForm, status: e.target.value as PublishStatus })}
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="pub-subtitle">Subtítulo o bajada *</label>
                    <span id="pub-subtitle-hint" className="hint">Idea fuerza de contexto (máx. 300 caracteres).</span>
                    <input
                      id="pub-subtitle"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.subtitle}
                      aria-describedby="pub-subtitle-hint"
                      data-error="pub-subtitle-err"
                      value={pubForm.subtitle}
                      onChange={(e) => setPubForm({ ...pubForm, subtitle: e.target.value })}
                    />
                    <div id="pub-subtitle-err" className="error-msg"><span role="img" aria-label="Error">!</span> El subtítulo es obligatorio (máx. 300 caracteres).</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="pub-authors">Autores (separados por comas) *</label>
                      <span id="pub-authors-hint" className="hint">Ej.: Ana Quispe, Luis Mendoza</span>
                      <input
                        id="pub-authors"
                        type="text"
                        required
                        aria-describedby="pub-authors-hint"
                        data-error="pub-authors-err"
                        value={pubForm.authorsText}
                        onChange={(e) => setPubForm({ ...pubForm, authorsText: e.target.value })}
                      />
                      <div id="pub-authors-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica al menos un autor.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-advisor">Docente revisor / asesor</label>
                      <span className="hint">Opcional. Ej.: Mag. Carlos Paredes</span>
                      <input
                        id="pub-advisor"
                        type="text"
                        maxLength={120}
                        value={pubForm.advisor}
                        onChange={(e) => setPubForm({ ...pubForm, advisor: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="pub-summary">Resumen ejecutivo *</label>
                    <span id="pub-summary-hint" className="hint">Se muestra en portada y listado (máx. 800 caracteres).</span>
                    <textarea
                      id="pub-summary"
                      required
                      maxLength={FIELD_LIMITS.summary}
                      aria-describedby="pub-summary-hint"
                      data-error="pub-summary-err"
                      value={pubForm.summary}
                      onChange={(e) => setPubForm({ ...pubForm, summary: e.target.value })}
                    />
                    <div id="pub-summary-err" className="error-msg"><span role="img" aria-label="Error">!</span> El resumen ejecutivo es obligatorio (máx. 800 caracteres).</div>
                  </div>

                  <div className="field">
                    <label htmlFor="pub-body">Cuerpo del artículo *</label>
                    <span id="pub-body-hint" className="hint">Separa párrafos con una línea en blanco (máx. 12 000 caracteres).</span>
                    <textarea
                      id="pub-body"
                      required
                      maxLength={FIELD_LIMITS.body}
                      style={{ minBlockSize: '10rem' }}
                      aria-describedby="pub-body-hint"
                      data-error="pub-body-err"
                      value={pubForm.body}
                      onChange={(e) => setPubForm({ ...pubForm, body: e.target.value })}
                    />
                    <div id="pub-body-err" className="error-msg"><span role="img" aria-label="Error">!</span> El cuerpo del análisis es obligatorio (máx. 12 000 caracteres).</div>
                  </div>

                  <div className="field">
                    <label htmlFor="pub-findings">Hallazgos clave (uno por línea)</label>
                    <span className="hint">Cada línea aparecerá como viñeta destacada en la vista de lectura.</span>
                    <textarea
                      id="pub-findings"
                      value={pubForm.keyFindingsText}
                      onChange={(e) => setPubForm({ ...pubForm, keyFindingsText: e.target.value })}
                    />
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="pub-sources">Fuentes de datos *</label>
                      <span id="pub-sources-hint" className="hint">Ej.: INEI (ENAHO 2025), BCRP (Series mensuales). Máx. 1000.</span>
                      <textarea
                        id="pub-sources"
                        required
                        maxLength={FIELD_LIMITS.sources}
                        aria-describedby="pub-sources-hint"
                        data-error="pub-sources-err"
                        value={pubForm.sources}
                        onChange={(e) => setPubForm({ ...pubForm, sources: e.target.value })}
                      />
                      <div id="pub-sources-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica las fuentes oficiales utilizadas.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="pub-citation">Cita sugerida *</label>
                      <span id="pub-citation-hint" className="hint">Formato APA de referencia (máx. 600 caracteres).</span>
                      <textarea
                        id="pub-citation"
                        required
                        maxLength={FIELD_LIMITS.suggestedCitation}
                        aria-describedby="pub-citation-hint"
                        data-error="pub-citation-err"
                        value={pubForm.suggestedCitation}
                        onChange={(e) => setPubForm({ ...pubForm, suggestedCitation: e.target.value })}
                      />
                      <div id="pub-citation-err" className="error-msg"><span role="img" aria-label="Error">!</span> Agrega la cita sugerida.</div>
                    </div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="pub-pdf">Enlace PDF (opcional)</label>
                      <span className="hint">URL completa https://...</span>
                      <input
                        id="pub-pdf"
                        type="url"
                        maxLength={400}
                        value={pubForm.pdfUrl}
                        onChange={(e) => setPubForm({ ...pubForm, pdfUrl: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="pub-repo">Enlace de repositorio / replicación (opcional)</label>
                      <span className="hint">URL completa https://...</span>
                      <input
                        id="pub-repo"
                        type="url"
                        maxLength={400}
                        value={pubForm.repoUrl}
                        onChange={(e) => setPubForm({ ...pubForm, repoUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={pubForm.featured}
                      onChange={(e) => setPubForm({ ...pubForm, featured: e.target.checked })}
                    />
                    <span>Destacar en la portada principal del Observatorio</span>
                  </label>

                  <div className="oe-admin-item__actions">
                    <button
                      type="submit"
                      className="btn btn--primary"
                      disabled={busyKey === 'save-pub'}
                    >
                      {busyKey === 'save-pub' ? 'Guardando...' : 'Guardar publicación'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setShowPubForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              {filteredPublications.length === 0 ? (
                <div className="empty-state">
                  <p>No hay publicaciones registradas que coincidan con el filtro actual.</p>
                </div>
              ) : (
                <div className="oe-admin-list">
                  {filteredPublications.map((pub) => (
                    <article key={pub.id} className="oe-admin-item">
                      <div className="oe-admin-item__main">
                        <div className="oe-admin-item__meta">
                          <span className="code-mono">{pub.code}</span>
                          <StatusTag status={pub.status} />
                          {pub.featured && <span className="tag tag--brand">Portada</span>}
                          <span className="tag tag--neutral">{TOPIC_LABELS[pub.topic]}</span>
                          <span className="oe-admin-item__sub">{pub.publishedAt}</span>
                        </div>
                        <h4 className="oe-admin-item__title">{pub.title}</h4>
                        <p className="oe-admin-item__sub">
                          {pub.authors.join(', ')} · {CATEGORY_LABELS[pub.category]}
                        </p>
                      </div>
                      <div className="oe-admin-item__actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          disabled={busyKey === `toggle-pub-${pub.id}`}
                          onClick={() => void handleTogglePubStatus(pub)}
                        >
                          {pub.status === 'published' ? 'Pasar a borrador' : 'Publicar'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => startEditPub(pub)}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        {confirmDeleteKey === `pub:${pub.id}` ? (
                          <>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              disabled={busyKey === `del-pub-${pub.id}`}
                              onClick={() => void handleDeletePub(pub.id)}
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              onClick={() => setConfirmDeleteKey(null)}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => setConfirmDeleteKey(`pub:${pub.id}`)}
                            aria-label={`Eliminar ${pub.title}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tab Panel: Gráficos */}
          <div
            role="tabpanel"
            aria-labelledby="admin-tab-graficos"
            hidden={activeTab !== 'graficos'}
          >
            <div className="oe-admin-panel-inner">
              <div className="oe-admin-toolbar">
                <p className="oe-admin-item__sub" style={{ fontSize: 'var(--text-sm)' }}>
                  Administra los gráficos semanales de la galería Data Observatorio.
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    if (showChartForm && !chartForm.id) {
                      setShowChartForm(false);
                    } else {
                      setChartForm(emptyChartForm());
                      setShowChartForm(true);
                    }
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{showChartForm && !chartForm.id ? 'Cerrar formulario' : 'Nuevo gráfico'}</span>
                </button>
              </div>

              {showChartForm && (
                <form ref={chartFormRef} onSubmit={handleSaveChart} className="oe-admin-form">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>
                    {chartForm.id ? 'Editar gráfico' : 'Nuevo gráfico'}
                  </h3>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ch-num">Numeración *</label>
                      <span id="ch-num-hint" className="hint">Ej.: Gráfico N.° 05 (máx. 40).</span>
                      <input
                        id="ch-num"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.chartNumber}
                        aria-describedby="ch-num-hint"
                        data-error="ch-num-err"
                        value={chartForm.number}
                        onChange={(e) => setChartForm({ ...chartForm, number: e.target.value })}
                      />
                      <div id="ch-num-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa la numeración del gráfico.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ch-type">Tipo de visualización</label>
                      <span className="hint">Formato del gráfico vectorial.</span>
                      <select
                        id="ch-type"
                        value={chartForm.chartType}
                        onChange={(e) => setChartForm({ ...chartForm, chartType: e.target.value as ChartType })}
                      >
                        <option value="bar">Barras verticales</option>
                        <option value="horizontal_bar">Barras horizontales</option>
                        <option value="line">Línea temporal</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="ch-topic">Eje temático</label>
                      <span className="hint">Tema principal.</span>
                      <select
                        id="ch-topic"
                        value={chartForm.topic}
                        onChange={(e) => setChartForm({ ...chartForm, topic: e.target.value as TopicId })}
                      >
                        {TOPIC_ORDER.map((t) => (
                          <option key={t} value={t}>{TOPIC_LABELS[t]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="ch-unit">Unidad *</label>
                      <span id="ch-unit-hint" className="hint">Ej.: %, miles de millones S/, var. %.</span>
                      <input
                        id="ch-unit"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.unit}
                        aria-describedby="ch-unit-hint"
                        data-error="ch-unit-err"
                        value={chartForm.unit}
                        onChange={(e) => setChartForm({ ...chartForm, unit: e.target.value })}
                      />
                      <div id="ch-unit-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica la unidad de medida.</div>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="ch-title">Título *</label>
                    <span id="ch-title-hint" className="hint">Máx. 200 caracteres.</span>
                    <input
                      id="ch-title"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.title}
                      aria-describedby="ch-title-hint"
                      data-error="ch-title-err"
                      value={chartForm.title}
                      onChange={(e) => setChartForm({ ...chartForm, title: e.target.value })}
                    />
                    <div id="ch-title-err" className="error-msg"><span role="img" aria-label="Error">!</span> El título es obligatorio.</div>
                  </div>

                  <div className="field">
                    <label htmlFor="ch-subtitle">Subtítulo / cobertura temporal *</label>
                    <span id="ch-subtitle-hint" className="hint">Máx. 300 caracteres.</span>
                    <input
                      id="ch-subtitle"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.subtitle}
                      aria-describedby="ch-subtitle-hint"
                      data-error="ch-subtitle-err"
                      value={chartForm.subtitle}
                      onChange={(e) => setChartForm({ ...chartForm, subtitle: e.target.value })}
                    />
                    <div id="ch-subtitle-err" className="error-msg"><span role="img" aria-label="Error">!</span> El subtítulo es obligatorio.</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ch-source">Fuente oficial *</label>
                      <span id="ch-source-hint" className="hint">Ej.: BCRP (Series mensuales). Máx. 200.</span>
                      <input
                        id="ch-source"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.chartSource}
                        aria-describedby="ch-source-hint"
                        data-error="ch-source-err"
                        value={chartForm.source}
                        onChange={(e) => setChartForm({ ...chartForm, source: e.target.value })}
                      />
                      <div id="ch-source-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica la fuente de los datos.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ch-date">Fecha *</label>
                      <span className="hint">Formato AAAA-MM-DD.</span>
                      <input
                        id="ch-date"
                        type="date"
                        required
                        value={chartForm.publishedAt}
                        onChange={(e) => setChartForm({ ...chartForm, publishedAt: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ch-status">Estado</label>
                      <span className="hint">Visibilidad pública.</span>
                      <select
                        id="ch-status"
                        value={chartForm.status}
                        onChange={(e) => setChartForm({ ...chartForm, status: e.target.value as PublishStatus })}
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado</option>
                      </select>
                    </div>
                  </div>

                  <fieldset style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <legend style={{ fontWeight: 600, fontSize: 'var(--text-sm)', paddingInline: '0.35rem' }}>
                      Serie de datos ({chartForm.series.length} puntos)
                    </legend>
                    <span className="hint">Usa punto decimal (ej. 68.4). Marca «Destacar» para resaltar la barra o punto principal.</span>
                    {chartForm.series.map((pt, i) => (
                      <div key={i} className="oe-admin-series-row">
                        <input
                          type="text"
                          className="input"
                          placeholder="Etiqueta (ej. Lima)"
                          aria-label={`Etiqueta del punto ${i + 1}`}
                          required
                          maxLength={60}
                          value={pt.label}
                          onChange={(e) => {
                            const next = [...chartForm.series];
                            next[i] = { ...next[i], label: e.target.value };
                            setChartForm({ ...chartForm, series: next });
                          }}
                        />
                        <input
                          type="number"
                          step="any"
                          className="input tabular"
                          placeholder="Valor"
                          aria-label={`Valor numérico del punto ${i + 1}`}
                          required
                          value={pt.value}
                          onChange={(e) => {
                            const next = [...chartForm.series];
                            next[i] = { ...next[i], value: e.target.value };
                            setChartForm({ ...chartForm, series: next });
                          }}
                        />
                        <label className="checkbox-row" style={{ whiteSpace: 'nowrap' }}>
                          <input
                            type="checkbox"
                            checked={pt.highlight}
                            onChange={(e) => {
                              const next = [...chartForm.series];
                              next[i] = { ...next[i], highlight: e.target.checked };
                              setChartForm({ ...chartForm, series: next });
                            }}
                          />
                          <span style={{ fontSize: 'var(--text-xs)' }}>Destacar</span>
                        </label>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          disabled={chartForm.series.length <= 2}
                          onClick={() => {
                            setChartForm({
                              ...chartForm,
                              series: chartForm.series.filter((_, idx) => idx !== i),
                            });
                          }}
                          aria-label={`Eliminar punto ${i + 1}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                    <div>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() =>
                          setChartForm({
                            ...chartForm,
                            series: [...chartForm.series, { label: '', value: '0', highlight: false }],
                          })
                        }
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>Agregar punto</span>
                      </button>
                    </div>
                  </fieldset>

                  <div className="field">
                    <label htmlFor="ch-note">Nota metodológica *</label>
                    <span id="ch-note-hint" className="hint">Aclaraciones de cálculo o cobertura (máx. 500 caracteres).</span>
                    <textarea
                      id="ch-note"
                      required
                      maxLength={FIELD_LIMITS.chartNote}
                      aria-describedby="ch-note-hint"
                      data-error="ch-note-err"
                      value={chartForm.note}
                      onChange={(e) => setChartForm({ ...chartForm, note: e.target.value })}
                    />
                    <div id="ch-note-err" className="error-msg"><span role="img" aria-label="Error">!</span> Agrega una breve nota metodológica.</div>
                  </div>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={chartForm.featured}
                      onChange={(e) => setChartForm({ ...chartForm, featured: e.target.checked })}
                    />
                    <span>Mostrar como gráfico destacado en portada</span>
                  </label>

                  <div className="oe-admin-item__actions">
                    <button type="submit" className="btn btn--primary" disabled={busyKey === 'save-chart'}>
                      {busyKey === 'save-chart' ? 'Guardando...' : 'Guardar gráfico'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setShowChartForm(false)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              <div className="oe-admin-list">
                {charts.map((chart) => (
                  <article key={chart.id} className="oe-admin-item">
                    <div className="oe-admin-item__main">
                      <div className="oe-admin-item__meta">
                        <span className="code-mono">{chart.number}</span>
                        <StatusTag status={chart.status} />
                        <span className="tag tag--data">{CHART_TYPE_LABELS[chart.chartType]}</span>
                        {chart.featured && <span className="tag tag--brand">Destacado</span>}
                      </div>
                      <h4 className="oe-admin-item__title">{chart.title}</h4>
                      <p className="oe-admin-item__sub">
                        {chart.series.length} puntos · {chart.unit} · {chart.source}
                      </p>
                    </div>
                    <div className="oe-admin-item__actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={busyKey === `toggle-chart-${chart.id}`}
                        onClick={() => void handleToggleChartStatus(chart)}
                      >
                        {chart.status === 'published' ? 'Ocultar' : 'Publicar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => startEditChart(chart)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                      {confirmDeleteKey === `chart:${chart.id}` ? (
                        <>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            disabled={busyKey === `del-chart-${chart.id}`}
                            onClick={() => void handleDeleteChart(chart.id)}
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setConfirmDeleteKey(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => setConfirmDeleteKey(`chart:${chart.id}`)}
                          aria-label={`Eliminar ${chart.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Panel: Eventos y Medios */}
          <div
            role="tabpanel"
            aria-labelledby="admin-tab-eventos"
            hidden={activeTab !== 'eventos'}
          >
            <div className="oe-admin-panel-inner">
              <div className="oe-admin-toolbar">
                <p className="oe-admin-item__sub" style={{ fontSize: 'var(--text-sm)' }}>
                  Gestiona seminarios, eventos académicos y menciones en prensa.
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    if (showEventForm && !eventForm.id) setShowEventForm(false);
                    else {
                      setEventForm(emptyEventForm());
                      setShowEventForm(true);
                    }
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{showEventForm && !eventForm.id ? 'Cerrar formulario' : 'Nuevo registro'}</span>
                </button>
              </div>

              {showEventForm && (
                <form ref={eventFormRef} onSubmit={handleSaveEvent} className="oe-admin-form">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>
                    {eventForm.id ? 'Editar evento o mención' : 'Nuevo evento o mención'}
                  </h3>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ev-kind">Tipo</label>
                      <span className="hint">Categoría en la sección de agenda.</span>
                      <select
                        id="ev-kind"
                        value={eventForm.kind}
                        onChange={(e) => setEventForm({ ...eventForm, kind: e.target.value as EventKind })}
                      >
                        <option value="evento">Evento</option>
                        <option value="seminario">Seminario</option>
                        <option value="prensa">Prensa</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="ev-date">Fecha *</label>
                      <span id="ev-date-hint" className="hint">Ej.: 15 nov 2026 (máx. 40).</span>
                      <input
                        id="ev-date"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.eventDate}
                        aria-describedby="ev-date-hint"
                        data-error="ev-date-err"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      />
                      <div id="ev-date-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica la fecha.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ev-status">Estado</label>
                      <span className="hint">Visibilidad pública.</span>
                      <select
                        id="ev-status"
                        value={eventForm.status}
                        onChange={(e) => setEventForm({ ...eventForm, status: e.target.value as PublishStatus })}
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="ev-title">Título *</label>
                    <span id="ev-title-hint" className="hint">Máx. 200 caracteres.</span>
                    <input
                      id="ev-title"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.title}
                      aria-describedby="ev-title-hint"
                      data-error="ev-title-err"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    />
                    <div id="ev-title-err" className="error-msg"><span role="img" aria-label="Error">!</span> El título es obligatorio.</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ev-time">Hora / lugar o medio *</label>
                      <span id="ev-time-hint" className="hint">Ej.: 18:00 h · Auditorio FCE o Diario Gestión.</span>
                      <input
                        id="ev-time"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.timeOrOutlet}
                        aria-describedby="ev-time-hint"
                        data-error="ev-time-err"
                        value={eventForm.timeOrOutlet}
                        onChange={(e) => setEventForm({ ...eventForm, timeOrOutlet: e.target.value })}
                      />
                      <div id="ev-time-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica el horario, auditorio o medio.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ev-speaker">Ponente o autor citado *</label>
                      <span id="ev-speaker-hint" className="hint">Máx. 160 caracteres.</span>
                      <input
                        id="ev-speaker"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.speakerOrAuthor}
                        aria-describedby="ev-speaker-hint"
                        data-error="ev-speaker-err"
                        value={eventForm.speakerOrAuthor}
                        onChange={(e) => setEventForm({ ...eventForm, speakerOrAuthor: e.target.value })}
                      />
                      <div id="ev-speaker-err" className="error-msg"><span role="img" aria-label="Error">!</span> Indica el ponente o autor.</div>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="ev-summary">Resumen *</label>
                    <span id="ev-summary-hint" className="hint">Máx. 600 caracteres.</span>
                    <textarea
                      id="ev-summary"
                      required
                      maxLength={FIELD_LIMITS.eventSummary}
                      aria-describedby="ev-summary-hint"
                      data-error="ev-summary-err"
                      value={eventForm.summary}
                      onChange={(e) => setEventForm({ ...eventForm, summary: e.target.value })}
                    />
                    <div id="ev-summary-err" className="error-msg"><span role="img" aria-label="Error">!</span> El resumen es obligatorio.</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ev-quote">Cita textual destacada (opcional)</label>
                      <span className="hint">Para menciones de prensa (máx. 500 caracteres).</span>
                      <textarea
                        id="ev-quote"
                        maxLength={FIELD_LIMITS.quote}
                        value={eventForm.quote}
                        onChange={(e) => setEventForm({ ...eventForm, quote: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ev-url">Enlace externo (opcional)</label>
                      <span className="hint">URL de inscripción, grabación o nota de prensa.</span>
                      <input
                        id="ev-url"
                        type="url"
                        maxLength={400}
                        value={eventForm.externalUrl}
                        onChange={(e) => setEventForm({ ...eventForm, externalUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="oe-admin-item__actions">
                    <button type="submit" className="btn btn--primary" disabled={busyKey === 'save-event'}>
                      {busyKey === 'save-event' ? 'Guardando...' : 'Guardar registro'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setShowEventForm(false)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              <div className="oe-admin-list">
                {events.map((ev) => (
                  <article key={ev.id} className="oe-admin-item">
                    <div className="oe-admin-item__main">
                      <div className="oe-admin-item__meta">
                        <span className="tag tag--data">{EVENT_KIND_LABELS[ev.kind]}</span>
                        <StatusTag status={ev.status} />
                        <span className="oe-admin-item__sub">{ev.date} · {ev.timeOrOutlet}</span>
                      </div>
                      <h4 className="oe-admin-item__title">{ev.title}</h4>
                      <p className="oe-admin-item__sub">{ev.speakerOrAuthor}</p>
                    </div>
                    <div className="oe-admin-item__actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={busyKey === `toggle-event-${ev.id}`}
                        onClick={() => void handleToggleEventStatus(ev)}
                      >
                        {ev.status === 'published' ? 'Ocultar' : 'Publicar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => startEditEvent(ev)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                      {confirmDeleteKey === `event:${ev.id}` ? (
                        <>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            disabled={busyKey === `del-event-${ev.id}`}
                            onClick={() => void handleDeleteEvent(ev.id)}
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setConfirmDeleteKey(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => setConfirmDeleteKey(`event:${ev.id}`)}
                          aria-label={`Eliminar ${ev.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Panel: Datos Abiertos */}
          <div
            role="tabpanel"
            aria-labelledby="admin-tab-datos"
            hidden={activeTab !== 'datos'}
          >
            <div className="oe-admin-panel-inner">
              <div className="oe-admin-toolbar">
                <p className="oe-admin-item__sub" style={{ fontSize: 'var(--text-sm)' }}>
                  Cataloga repositorios reproducibles con scripts, bases limpias y diccionarios.
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    if (showDatasetForm && !datasetForm.id) setShowDatasetForm(false);
                    else {
                      setDatasetForm(emptyDatasetForm());
                      setShowDatasetForm(true);
                    }
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{showDatasetForm && !datasetForm.id ? 'Cerrar formulario' : 'Nuevo conjunto'}</span>
                </button>
              </div>

              {showDatasetForm && (
                <form ref={datasetFormRef} onSubmit={handleSaveDataset} className="oe-admin-form">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>
                    {datasetForm.id ? 'Editar conjunto de datos' : 'Nuevo conjunto de datos'}
                  </h3>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ds-code">Código *</label>
                      <span id="ds-code-hint" className="hint">Ej.: OE-DATA-2026-05 (máx. 32).</span>
                      <input
                        id="ds-code"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.code}
                        aria-describedby="ds-code-hint"
                        data-error="ds-code-err"
                        value={datasetForm.code}
                        onChange={(e) => setDatasetForm({ ...datasetForm, code: e.target.value })}
                      />
                      <div id="ds-code-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa un código válido.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ds-org">Fuente principal</label>
                      <span className="hint">Entidad generadora del dato.</span>
                      <select
                        id="ds-org"
                        value={datasetForm.sourceOrg}
                        onChange={(e) => setDatasetForm({ ...datasetForm, sourceOrg: e.target.value as DataSourceOrg })}
                      >
                        {SOURCE_ORGS.map((org) => (
                          <option key={org} value={org}>{org}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="ds-status">Estado</label>
                      <span className="hint">Visibilidad pública.</span>
                      <select
                        id="ds-status"
                        value={datasetForm.status}
                        onChange={(e) => setDatasetForm({ ...datasetForm, status: e.target.value as PublishStatus })}
                      >
                        <option value="draft">Borrador</option>
                        <option value="published">Publicado</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="ds-title">Título *</label>
                    <span id="ds-title-hint" className="hint">Máx. 200 caracteres.</span>
                    <input
                      id="ds-title"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.title}
                      aria-describedby="ds-title-hint"
                      data-error="ds-title-err"
                      value={datasetForm.title}
                      onChange={(e) => setDatasetForm({ ...datasetForm, title: e.target.value })}
                    />
                    <div id="ds-title-err" className="error-msg"><span role="img" aria-label="Error">!</span> El título es obligatorio.</div>
                  </div>

                  <div className="field">
                    <label htmlFor="ds-desc">Descripción *</label>
                    <span id="ds-desc-hint" className="hint">Contenido del paquete y alcance (máx. 600).</span>
                    <textarea
                      id="ds-desc"
                      required
                      maxLength={FIELD_LIMITS.datasetDescription}
                      aria-describedby="ds-desc-hint"
                      data-error="ds-desc-err"
                      value={datasetForm.description}
                      onChange={(e) => setDatasetForm({ ...datasetForm, description: e.target.value })}
                    />
                    <div id="ds-desc-err" className="error-msg"><span role="img" aria-label="Error">!</span> Agrega una descripción.</div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ds-tools">Herramientas (separadas por comas)</label>
                      <span className="hint">Ej.: Stata, R, Python, Excel.</span>
                      <input
                        id="ds-tools"
                        type="text"
                        value={datasetForm.toolsText}
                        onChange={(e) => setDatasetForm({ ...datasetForm, toolsText: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ds-period">Periodo cubierto *</label>
                      <span className="hint">Ej.: 2018–2025 (máx. 80).</span>
                      <input
                        id="ds-period"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.period}
                        value={datasetForm.period}
                        onChange={(e) => setDatasetForm({ ...datasetForm, period: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ds-license">Licencia *</label>
                      <span className="hint">Ej.: CC BY 4.0 (máx. 60).</span>
                      <input
                        id="ds-license"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.license}
                        value={datasetForm.license}
                        onChange={(e) => setDatasetForm({ ...datasetForm, license: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="ds-updated">Etiqueta de actualización *</label>
                      <span className="hint">Ej.: Actualizado oct 2026 (máx. 60).</span>
                      <input
                        id="ds-updated"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.updatedLabel}
                        value={datasetForm.updatedLabel}
                        onChange={(e) => setDatasetForm({ ...datasetForm, updatedLabel: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="oe-admin-form-grid">
                    <div className="field">
                      <label htmlFor="ds-repo">Enlace de repositorio *</label>
                      <span id="ds-repo-hint" className="hint">URL completa https://...</span>
                      <input
                        id="ds-repo"
                        type="url"
                        required
                        maxLength={400}
                        aria-describedby="ds-repo-hint"
                        data-error="ds-repo-err"
                        value={datasetForm.repoUrl}
                        onChange={(e) => setDatasetForm({ ...datasetForm, repoUrl: e.target.value })}
                      />
                      <div id="ds-repo-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa una URL válida.</div>
                    </div>
                    <div className="field">
                      <label htmlFor="ds-drive">Enlace de descarga directa / archivo (opcional)</label>
                      <span className="hint">URL completa https://...</span>
                      <input
                        id="ds-drive"
                        type="url"
                        maxLength={400}
                        value={datasetForm.driveUrl}
                        onChange={(e) => setDatasetForm({ ...datasetForm, driveUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="oe-admin-item__actions">
                    <button type="submit" className="btn btn--primary" disabled={busyKey === 'save-dataset'}>
                      {busyKey === 'save-dataset' ? 'Guardando...' : 'Guardar conjunto de datos'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => setShowDatasetForm(false)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              <div className="oe-admin-list">
                {datasets.map((ds) => (
                  <article key={ds.id} className="oe-admin-item">
                    <div className="oe-admin-item__main">
                      <div className="oe-admin-item__meta">
                        <span className="code-mono">{ds.code}</span>
                        <StatusTag status={ds.status} />
                        <span className="tag tag--data">{ds.sourceOrg}</span>
                        <span className="oe-admin-item__sub">{ds.period} · {ds.license}</span>
                      </div>
                      <h4 className="oe-admin-item__title">{ds.title}</h4>
                      <p className="oe-admin-item__sub">{ds.tools.join(' · ')} — {ds.updatedLabel}</p>
                    </div>
                    <div className="oe-admin-item__actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        disabled={busyKey === `toggle-ds-${ds.id}`}
                        onClick={() => void handleToggleDatasetStatus(ds)}
                      >
                        {ds.status === 'published' ? 'Ocultar' : 'Publicar'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => startEditDataset(ds)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                      {confirmDeleteKey === `ds:${ds.id}` ? (
                        <>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            disabled={busyKey === `del-ds-${ds.id}`}
                            onClick={() => void handleDeleteDataset(ds.id)}
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setConfirmDeleteKey(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => setConfirmDeleteKey(`ds:${ds.id}`)}
                          aria-label={`Eliminar ${ds.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Panel: Comunidad */}
          <div
            role="tabpanel"
            aria-labelledby="admin-tab-comunidad"
            hidden={activeTab !== 'comunidad'}
          >
            <div className="oe-admin-panel-inner">
              <div className="oe-admin-toolbar">
                <h3 style={{ fontSize: 'var(--text-lg)' }}>
                  Suscriptores al boletín ({subscribers.length})
                </h3>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={subscribers.length === 0}
                  onClick={handleExportSubscribersCsv}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>Exportar CSV</span>
                </button>
              </div>

              {subscribers.length === 0 ? (
                <div className="empty-state">
                  <p>Todavía no hay suscriptores registrados.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>Afiliación</th>
                        <th>Temas</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscribers.map((sub) => (
                        <tr key={sub.uid}>
                          <td>{sub.fullName}</td>
                          <td>{sub.email}</td>
                          <td>{sub.affiliation || '—'}</td>
                          <td>{sub.topics.map((t) => TOPIC_LABELS[t] || t).join(', ')}</td>
                          <td>
                            <span className={`tag ${sub.active ? 'tag--positive' : 'tag--neutral'}`}>
                              {sub.active ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <hr className="divider" />

              <h3 style={{ fontSize: 'var(--text-lg)' }}>
                Bandeja de consultas y prensa ({inquiries.length})
              </h3>
              {inquiries.length === 0 ? (
                <div className="empty-state">
                  <p>No hay solicitudes pendientes en la bandeja.</p>
                </div>
              ) : (
                <div className="oe-admin-list">
                  {inquiries.map((inq) => (
                    <article key={inq.id} className="oe-admin-item">
                      <div className="oe-admin-item__main">
                        <div className="oe-admin-item__meta">
                          <InquiryStatusTag status={inq.status} />
                          <span className="tag tag--neutral">{INQUIRY_TYPE_LABELS[inq.inquiryType]}</span>
                          {inq.createdAt && (
                            <span className="oe-admin-item__sub">{inq.createdAt.slice(0, 10)}</span>
                          )}
                        </div>
                        <h4 className="oe-admin-item__title">{inq.subject}</h4>
                        <p className="oe-admin-item__sub">
                          <strong>{inq.fullName}</strong> ({inq.email})
                          {inq.organization ? ` · ${inq.organization}` : ''}
                        </p>
                        <p style={{ fontSize: 'var(--text-sm)', marginTop: '0.25rem', whiteSpace: 'pre-wrap' }}>
                          {inq.message}
                        </p>
                      </div>
                      <div className="oe-admin-item__actions">
                        <label className="visually-hidden" htmlFor={`inq-st-${inq.id}`}>
                          Estado de la consulta {inq.subject}
                        </label>
                        <select
                          id={`inq-st-${inq.id}`}
                          className="select"
                          style={{ inlineSize: 'auto', minBlockSize: '2.125rem', fontSize: 'var(--text-xs)' }}
                          disabled={busyKey === `inq-status-${inq.id}`}
                          value={inq.status}
                          onChange={(e) =>
                            void handleInquiryStatusChange(inq.id, e.target.value as InquiryStatus)
                          }
                        >
                          <option value="new">Recibido</option>
                          <option value="reviewed">En revisión</option>
                          <option value="replied">Respondido</option>
                        </select>
                        {confirmDeleteKey === `inq:${inq.id}` ? (
                          <>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              disabled={busyKey === `del-inq-${inq.id}`}
                              onClick={() => void handleDeleteInquiry(inq.id)}
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              onClick={() => setConfirmDeleteKey(null)}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => setConfirmDeleteKey(`inq:${inq.id}`)}
                            aria-label={`Eliminar consulta ${inq.subject}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tab Panel: Equipo Editor (bootstrap admin only) */}
          {isBootstrapAdmin && (
            <div
              role="tabpanel"
              aria-labelledby="admin-tab-equipo"
              hidden={activeTab !== 'equipo'}
            >
              <div className="oe-admin-panel-inner">
                <div className="card card--accent">
                  <div className="oe-admin-toolbar">
                    <div>
                      <h3 style={{ fontSize: 'var(--text-lg)' }}>Contenido piloto institucional</h3>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                        Carga o restablece de forma idempotente las publicaciones, gráficos, eventos
                        y conjuntos de datos piloto de la FCE-UNMSM.
                      </p>
                    </div>
                    {confirmSeed ? (
                      <div className="oe-admin-item__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={busyKey === 'seed-pilot'}
                          onClick={() => void handleSeedPilot()}
                        >
                          <Sparkles size={14} aria-hidden="true" />
                          <span>{busyKey === 'seed-pilot' ? 'Cargando...' : 'Sí, cargar ahora'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setConfirmSeed(false)}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => setConfirmSeed(true)}
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Cargar contenido piloto</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="oe-admin-toolbar">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>
                    Editores autorizados ({editors.length})
                  </h3>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      if (showEditorForm) setShowEditorForm(false);
                      else {
                        setEditorForm(emptyEditorForm());
                        setShowEditorForm(true);
                      }
                    }}
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>{showEditorForm ? 'Cerrar formulario' : 'Agregar editor'}</span>
                  </button>
                </div>

                {showEditorForm && (
                  <form ref={editorFormRef} onSubmit={handleSaveEditor} className="oe-admin-form">
                    <h4 style={{ fontSize: 'var(--text-base)' }}>Autorizar nuevo editor</h4>
                    <div className="oe-admin-form-grid">
                      <div className="field">
                        <label htmlFor="ed-uid">Identificador de cuenta *</label>
                        <span id="ed-uid-hint" className="hint">Disponible en la sección «Mi cuenta» del usuario tras iniciar sesión.</span>
                        <input
                          id="ed-uid"
                          type="text"
                          required
                          maxLength={128}
                          aria-describedby="ed-uid-hint"
                          data-error="ed-uid-err"
                          value={editorForm.uid}
                          onChange={(e) => setEditorForm({ ...editorForm, uid: e.target.value })}
                        />
                        <div id="ed-uid-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa el identificador de cuenta.</div>
                      </div>
                      <div className="field">
                        <label htmlFor="ed-email">Correo electrónico *</label>
                        <span id="ed-email-hint" className="hint">Máx. 160 caracteres.</span>
                        <input
                          id="ed-email"
                          type="email"
                          required
                          maxLength={FIELD_LIMITS.email}
                          aria-describedby="ed-email-hint"
                          data-error="ed-email-err"
                          value={editorForm.email}
                          onChange={(e) => setEditorForm({ ...editorForm, email: e.target.value })}
                        />
                        <div id="ed-email-err" className="error-msg"><span role="img" aria-label="Error">!</span> Ingresa un correo electrónico válido.</div>
                      </div>
                      <div className="field">
                        <label htmlFor="ed-name">Nombre completo *</label>
                        <span className="hint">Máx. 120 caracteres.</span>
                        <input
                          id="ed-name"
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.displayName}
                          value={editorForm.displayName}
                          onChange={(e) => setEditorForm({ ...editorForm, displayName: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="ed-role">Rol editorial *</label>
                        <span className="hint">Ej.: Docente revisor, Editor de área.</span>
                        <input
                          id="ed-role"
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.role}
                          value={editorForm.role}
                          onChange={(e) => setEditorForm({ ...editorForm, role: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="ed-area">Área *</label>
                        <span className="hint">Ej.: Mercado Laboral, Datos Abiertos.</span>
                        <input
                          id="ed-area"
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.area}
                          value={editorForm.area}
                          onChange={(e) => setEditorForm({ ...editorForm, area: e.target.value })}
                        />
                      </div>
                    </div>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={editorForm.active}
                        onChange={(e) => setEditorForm({ ...editorForm, active: e.target.checked })}
                      />
                      <span>Permiso editorial activo</span>
                    </label>

                    <div className="oe-admin-item__actions">
                      <button type="submit" className="btn btn--primary" disabled={busyKey === 'save-editor'}>
                        {busyKey === 'save-editor' ? 'Guardando...' : 'Guardar editor'}
                      </button>
                      <button type="button" className="btn btn--ghost" onClick={() => setShowEditorForm(false)}>
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                {editors.length === 0 ? (
                  <div className="empty-state">
                    <p>No hay editores adicionales registrados. La dirección principal siempre conserva acceso.</p>
                  </div>
                ) : (
                  <div className="oe-admin-list">
                    {editors.map((ed) => (
                      <article key={ed.uid} className="oe-admin-item">
                        <div className="oe-admin-item__main">
                          <div className="oe-admin-item__meta">
                            <span className={`tag ${ed.active ? 'tag--positive' : 'tag--neutral'}`}>
                              {ed.active ? 'Activo' : 'Suspendido'}
                            </span>
                            <span className="tag tag--brand">{ed.role}</span>
                            <span className="oe-admin-item__sub">{ed.area}</span>
                          </div>
                          <h4 className="oe-admin-item__title">{ed.displayName}</h4>
                          <p className="oe-admin-item__sub">{ed.email} · {ed.uid}</p>
                        </div>
                        <div className="oe-admin-item__actions">
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            disabled={busyKey === `toggle-ed-${ed.uid}`}
                            onClick={() => void handleToggleEditor(ed)}
                          >
                            {ed.active ? 'Suspender' : 'Activar'}
                          </button>
                          {confirmDeleteKey === `ed:${ed.uid}` ? (
                            <>
                              <button
                                type="button"
                                className="btn btn--danger btn--sm"
                                disabled={busyKey === `del-ed-${ed.uid}`}
                                onClick={() => void handleDeleteEditor(ed.uid)}
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                onClick={() => setConfirmDeleteKey(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              onClick={() => setConfirmDeleteKey(`ed:${ed.uid}`)}
                              aria-label={`Retirar a ${ed.displayName}`}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
