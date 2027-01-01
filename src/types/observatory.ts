export type TopicId =
  | 'macro_finanzas'
  | 'mercado_laboral'
  | 'sectorial_regional'
  | 'politica_publica';

export type PublicationCategory =
  | 'nota_coyuntura'
  | 'reporte_sectorial'
  | 'policy_brief'
  | 'documento_trabajo';

export type PublishStatus = 'draft' | 'published';

export type ChartType = 'bar' | 'horizontal_bar' | 'line';

export type EventKind = 'evento' | 'seminario' | 'prensa';

export type DataSourceOrg = 'ENAHO-INEI' | 'BCRP' | 'MEF' | 'MTPE' | 'MIXTO';

export type InquiryType = 'consulta' | 'prensa' | 'colaboracion' | 'convocatoria';

export type InquiryStatus = 'new' | 'reviewed' | 'replied';

export interface Publication {
  id: string;
  code: string;
  title: string;
  slug: string;
  subtitle: string;
  category: PublicationCategory;
  topic: TopicId;
  authors: string[];
  advisor?: string;
  publishedAt: string;
  summary: string;
  body: string;
  keyFindings: string[];
  sources: string;
  suggestedCitation: string;
  pdfUrl?: string;
  repoUrl?: string;
  featured: boolean;
  status: PublishStatus;
  ownerId: string;
}

export interface ChartPoint {
  label: string;
  value: number;
  highlight?: boolean;
}

export interface ObservatoryChart {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  topic: TopicId;
  chartType: ChartType;
  unit: string;
  source: string;
  series: ChartPoint[];
  note: string;
  publishedAt: string;
  featured: boolean;
  status: PublishStatus;
  ownerId: string;
}

export interface ObservatoryEvent {
  id: string;
  kind: EventKind;
  title: string;
  date: string;
  timeOrOutlet: string;
  speakerOrAuthor: string;
  summary: string;
  quote?: string;
  externalUrl?: string;
  status: PublishStatus;
  ownerId: string;
}

export interface OpenDataset {
  id: string;
  code: string;
  title: string;
  sourceOrg: DataSourceOrg;
  tools: string[];
  description: string;
  period: string;
  repoUrl: string;
  driveUrl?: string;
  license: string;
  updatedLabel: string;
  status: PublishStatus;
  ownerId: string;
}

export interface SubscriberRecord {
  uid: string;
  ownerId: string;
  email: string;
  fullName: string;
  affiliation: string;
  topics: TopicId[];
  active: boolean;
}

export interface InquiryRecord {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  organization: string;
  inquiryType: InquiryType;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt?: string;
}

export interface EditorRecord {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  area: string;
  active: boolean;
  addedBy: string;
}

export const TOPIC_LABELS: Record<TopicId, string> = {
  macro_finanzas: 'Macro y Finanzas',
  mercado_laboral: 'Mercado Laboral',
  sectorial_regional: 'Sectorial y Regional',
  politica_publica: 'Política Pública',
};

export const CATEGORY_LABELS: Record<PublicationCategory, string> = {
  nota_coyuntura: 'Nota de coyuntura',
  reporte_sectorial: 'Reporte sectorial',
  policy_brief: 'Policy brief',
  documento_trabajo: 'Documento de trabajo',
};

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  evento: 'Evento',
  seminario: 'Seminario',
  prensa: 'Prensa',
};

export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  consulta: 'Consulta académica',
  prensa: 'Solicitud de prensa',
  colaboracion: 'Colaboración o alianza',
  convocatoria: 'Convocatoria estudiantil',
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'Recibido',
  reviewed: 'En revisión',
  replied: 'Respondido',
};

export const TOPIC_ORDER: TopicId[] = [
  'macro_finanzas',
  'mercado_laboral',
  'sectorial_regional',
  'politica_publica',
];

export const CATEGORY_ORDER: PublicationCategory[] = [
  'nota_coyuntura',
  'reporte_sectorial',
  'policy_brief',
  'documento_trabajo',
];

export const FIELD_LIMITS = {
  code: 32,
  title: 200,
  slug: 120,
  subtitle: 300,
  summary: 800,
  body: 12000,
  sources: 1000,
  suggestedCitation: 600,
  chartNumber: 40,
  unit: 40,
  chartSource: 200,
  chartNote: 500,
  eventDate: 40,
  timeOrOutlet: 120,
  speakerOrAuthor: 160,
  eventSummary: 600,
  quote: 500,
  datasetDescription: 600,
  period: 80,
  license: 60,
  updatedLabel: 60,
  email: 160,
  fullName: 120,
  affiliation: 120,
  organization: 160,
  subject: 160,
  message: 2500,
  displayName: 120,
  role: 80,
  area: 80,
} as const;
