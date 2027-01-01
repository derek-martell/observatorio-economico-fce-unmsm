import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  buildFirestoreErrorInfo,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  PILOT_CHARTS,
  PILOT_DATASETS,
  PILOT_EVENTS,
  PILOT_PUBLICATIONS,
} from './pilotData';
import {
  FIELD_LIMITS,
  type ChartPoint,
  type EditorRecord,
  type InquiryRecord,
  type InquiryStatus,
  type ObservatoryChart,
  type ObservatoryEvent,
  type OpenDataset,
  type Publication,
  type SubscriberRecord,
} from '../types/observatory';

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function trimTo(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

function optionalTrimTo(value: string | undefined, max: number): string | undefined {
  const trimmed = (value ?? '').trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : undefined;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function sortByDateDesc<T extends { publishedAt?: string; createdAt?: string; date?: string }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const left = a.publishedAt ?? a.date ?? a.createdAt ?? '';
    const right = b.publishedAt ?? b.date ?? b.createdAt ?? '';
    return right.localeCompare(left);
  });
}

function reportListenerError(
  err: unknown,
  operationType: OperationType,
  path: string,
  onError?: (error: Error) => void,
): void {
  const info = buildFirestoreErrorInfo(err, operationType, path);
  const serialized = JSON.stringify(info);
  console.error('Firestore Error: ', serialized);
  onError?.(new Error(serialized));
}

export async function checkIsEditor(
  uid: string,
  email?: string | null,
  emailVerified?: boolean,
): Promise<boolean> {
  if (
    emailVerified === true &&
    email &&
    email.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }

  try {
    const snap = await getDoc(doc(db, 'editors', uid));
    if (!snap.exists()) return false;
    return snap.data()?.active === true;
  } catch {
    return false;
  }
}

export interface PublicContentCallbacks {
  onPublications: (items: Publication[]) => void;
  onCharts: (items: ObservatoryChart[]) => void;
  onEvents: (items: ObservatoryEvent[]) => void;
  onDatasets: (items: OpenDataset[]) => void;
  onError?: (error: Error) => void;
}

export function subscribePublicContent(callbacks: PublicContentCallbacks): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      query(collection(db, 'publications'), where('status', '==', 'published')),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as Publication), id: d.id }));
        callbacks.onPublications(sortByDateDesc(items));
      },
      (err) => reportListenerError(err, OperationType.LIST, 'publications', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'charts'), where('status', '==', 'published')),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as ObservatoryChart), id: d.id }));
        callbacks.onCharts(
          [...items].sort((a, b) => (a.number || '').localeCompare(b.number || '', 'es')),
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'charts', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'events'), where('status', '==', 'published')),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as ObservatoryEvent), id: d.id }));
        callbacks.onEvents(sortByDateDesc(items));
      },
      (err) => reportListenerError(err, OperationType.LIST, 'events', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'datasets'), where('status', '==', 'published')),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as OpenDataset), id: d.id }));
        callbacks.onDatasets(
          [...items].sort((a, b) => (a.code || '').localeCompare(b.code || '', 'es')),
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'datasets', callbacks.onError),
    ),
  );

  return () => {
    unsubs.forEach((unsub) => unsub());
  };
}

export interface AdminContentCallbacks {
  onPublications: (items: Publication[]) => void;
  onCharts: (items: ObservatoryChart[]) => void;
  onEvents: (items: ObservatoryEvent[]) => void;
  onDatasets: (items: OpenDataset[]) => void;
  onSubscribers: (items: SubscriberRecord[]) => void;
  onInquiries: (items: InquiryRecord[]) => void;
  onEditors: (items: EditorRecord[]) => void;
  onError?: (error: Error) => void;
}

export function subscribeAdminContent(callbacks: AdminContentCallbacks): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      collection(db, 'publications'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as Publication), id: d.id }));
        callbacks.onPublications(sortByDateDesc(items));
      },
      (err) => reportListenerError(err, OperationType.LIST, 'publications', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'charts'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as ObservatoryChart), id: d.id }));
        callbacks.onCharts(
          [...items].sort((a, b) => (a.number || '').localeCompare(b.number || '', 'es')),
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'charts', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'events'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as ObservatoryEvent), id: d.id }));
        callbacks.onEvents(sortByDateDesc(items));
      },
      (err) => reportListenerError(err, OperationType.LIST, 'events', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'datasets'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as OpenDataset), id: d.id }));
        callbacks.onDatasets(
          [...items].sort((a, b) => (a.code || '').localeCompare(b.code || '', 'es')),
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'datasets', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'subscribers'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as SubscriberRecord), uid: d.id }));
        callbacks.onSubscribers(
          [...items].sort((a, b) => (a.fullName || '').localeCompare(b.fullName || '', 'es')),
        );
      },
      (err) => reportListenerError(err, OperationType.LIST, 'subscribers', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as InquiryRecord), id: d.id }));
        callbacks.onInquiries(sortByDateDesc(items));
      },
      (err) => reportListenerError(err, OperationType.LIST, 'inquiries', callbacks.onError),
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'editors'),
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as EditorRecord), uid: d.id }));
        callbacks.onEditors(
          [...items].sort((a, b) => (a.displayName || '').localeCompare(b.displayName || '', 'es')),
        );
      },
      () => {
        // Non-bootstrap editors may not have list permission on editors; leave list empty quietly.
        callbacks.onEditors([]);
      },
    ),
  );

  return () => {
    unsubs.forEach((unsub) => unsub());
  };
}

export async function getMySubscriber(uid: string): Promise<SubscriberRecord | null> {
  const path = `subscribers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'subscribers', uid));
    if (!snap.exists()) return null;
    return { ...(snap.data() as SubscriberRecord), uid: snap.id };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveMySubscriber(
  uid: string,
  data: Omit<SubscriberRecord, 'uid' | 'ownerId'>,
): Promise<SubscriberRecord> {
  const path = `subscribers/${uid}`;
  const payload: SubscriberRecord = stripUndefined({
    uid,
    ownerId: uid,
    email: trimTo(data.email, FIELD_LIMITS.email),
    fullName: trimTo(data.fullName, FIELD_LIMITS.fullName),
    affiliation: trimTo(data.affiliation, FIELD_LIMITS.affiliation),
    topics: Array.isArray(data.topics) ? Array.from(new Set(data.topics)).slice(0, 4) : [],
    active: Boolean(data.active),
  });

  try {
    await setDoc(doc(db, 'subscribers', uid), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMySubscriber(uid: string): Promise<void> {
  const path = `subscribers/${uid}`;
  try {
    await deleteDoc(doc(db, 'subscribers', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeMyInquiries(
  uid: string,
  onData: (items: InquiryRecord[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(collection(db, 'inquiries'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ ...(d.data() as InquiryRecord), id: d.id }));
      onData(sortByDateDesc(items));
    },
    (err) => reportListenerError(err, OperationType.LIST, 'inquiries', onError),
  );
}

export async function createInquiry(
  uid: string,
  data: Omit<InquiryRecord, 'id' | 'ownerId' | 'status' | 'createdAt'>,
): Promise<InquiryRecord> {
  const id = generateId('inq');
  const path = `inquiries/${id}`;
  const payload: InquiryRecord = stripUndefined({
    id,
    ownerId: uid,
    fullName: trimTo(data.fullName, FIELD_LIMITS.fullName),
    email: trimTo(data.email, FIELD_LIMITS.email),
    organization: trimTo(data.organization, FIELD_LIMITS.organization),
    inquiryType: data.inquiryType,
    subject: trimTo(data.subject, FIELD_LIMITS.subject),
    message: trimTo(data.message, FIELD_LIMITS.message),
    status: 'new',
    createdAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function savePublication(
  input: Omit<Publication, 'id' | 'ownerId'> & { id?: string; ownerId?: string },
  uid: string,
): Promise<Publication> {
  const id = input.id && input.id.trim().length > 0 ? input.id.trim() : generateId('pub');
  const path = `publications/${id}`;
  const payload: Publication = stripUndefined({
    id,
    code: trimTo(input.code, FIELD_LIMITS.code),
    title: trimTo(input.title, FIELD_LIMITS.title),
    slug: trimTo(input.slug, FIELD_LIMITS.slug),
    subtitle: trimTo(input.subtitle, FIELD_LIMITS.subtitle),
    category: input.category,
    topic: input.topic,
    authors: input.authors.map((a) => a.trim().slice(0, 120)).filter(Boolean).slice(0, 20),
    advisor: optionalTrimTo(input.advisor, FIELD_LIMITS.speakerOrAuthor),
    publishedAt: trimTo(input.publishedAt, 10),
    summary: trimTo(input.summary, FIELD_LIMITS.summary),
    body: trimTo(input.body, FIELD_LIMITS.body),
    keyFindings: input.keyFindings.map((f) => f.trim().slice(0, 400)).filter(Boolean).slice(0, 12),
    sources: trimTo(input.sources, FIELD_LIMITS.sources),
    suggestedCitation: trimTo(input.suggestedCitation, FIELD_LIMITS.suggestedCitation),
    pdfUrl: optionalTrimTo(input.pdfUrl, 500),
    repoUrl: optionalTrimTo(input.repoUrl, 500),
    featured: Boolean(input.featured),
    status: input.status,
    ownerId: input.ownerId && input.ownerId.trim().length > 0 ? input.ownerId.trim() : uid,
  });

  try {
    await setDoc(doc(db, 'publications', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deletePublication(id: string): Promise<void> {
  const path = `publications/${id}`;
  try {
    await deleteDoc(doc(db, 'publications', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveChart(
  input: Omit<ObservatoryChart, 'id' | 'ownerId'> & { id?: string; ownerId?: string },
  uid: string,
): Promise<ObservatoryChart> {
  const id = input.id && input.id.trim().length > 0 ? input.id.trim() : generateId('chart');
  const path = `charts/${id}`;
  const cleanSeries: ChartPoint[] = input.series
    .map((pt) =>
      stripUndefined({
        label: trimTo(pt.label, 60),
        value: Number(pt.value),
        highlight: pt.highlight ? true : undefined,
      }),
    )
    .filter((pt) => pt.label.length > 0 && Number.isFinite(pt.value))
    .slice(0, 40);

  const payload: ObservatoryChart = stripUndefined({
    id,
    number: trimTo(input.number, FIELD_LIMITS.chartNumber),
    title: trimTo(input.title, FIELD_LIMITS.title),
    subtitle: trimTo(input.subtitle, FIELD_LIMITS.subtitle),
    topic: input.topic,
    chartType: input.chartType,
    unit: trimTo(input.unit, FIELD_LIMITS.unit),
    source: trimTo(input.source, FIELD_LIMITS.chartSource),
    series: cleanSeries,
    note: trimTo(input.note, FIELD_LIMITS.chartNote),
    publishedAt: trimTo(input.publishedAt, 10),
    featured: Boolean(input.featured),
    status: input.status,
    ownerId: input.ownerId && input.ownerId.trim().length > 0 ? input.ownerId.trim() : uid,
  });

  try {
    await setDoc(doc(db, 'charts', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteChart(id: string): Promise<void> {
  const path = `charts/${id}`;
  try {
    await deleteDoc(doc(db, 'charts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveEvent(
  input: Omit<ObservatoryEvent, 'id' | 'ownerId'> & { id?: string; ownerId?: string },
  uid: string,
): Promise<ObservatoryEvent> {
  const id = input.id && input.id.trim().length > 0 ? input.id.trim() : generateId('event');
  const path = `events/${id}`;
  const payload: ObservatoryEvent = stripUndefined({
    id,
    kind: input.kind,
    title: trimTo(input.title, FIELD_LIMITS.title),
    date: trimTo(input.date, FIELD_LIMITS.eventDate),
    timeOrOutlet: trimTo(input.timeOrOutlet, FIELD_LIMITS.timeOrOutlet),
    speakerOrAuthor: trimTo(input.speakerOrAuthor, FIELD_LIMITS.speakerOrAuthor),
    summary: trimTo(input.summary, FIELD_LIMITS.eventSummary),
    quote: optionalTrimTo(input.quote, FIELD_LIMITS.quote),
    externalUrl: optionalTrimTo(input.externalUrl, 500),
    status: input.status,
    ownerId: input.ownerId && input.ownerId.trim().length > 0 ? input.ownerId.trim() : uid,
  });

  try {
    await setDoc(doc(db, 'events', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteEvent(id: string): Promise<void> {
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveDataset(
  input: Omit<OpenDataset, 'id' | 'ownerId'> & { id?: string; ownerId?: string },
  uid: string,
): Promise<OpenDataset> {
  const id = input.id && input.id.trim().length > 0 ? input.id.trim() : generateId('data');
  const path = `datasets/${id}`;
  const payload: OpenDataset = stripUndefined({
    id,
    code: trimTo(input.code, FIELD_LIMITS.code),
    title: trimTo(input.title, FIELD_LIMITS.title),
    sourceOrg: input.sourceOrg,
    tools: input.tools.map((t) => t.trim().slice(0, 40)).filter(Boolean).slice(0, 10),
    description: trimTo(input.description, FIELD_LIMITS.datasetDescription),
    period: trimTo(input.period, FIELD_LIMITS.period),
    repoUrl: trimTo(input.repoUrl, 500),
    driveUrl: optionalTrimTo(input.driveUrl, 500),
    license: trimTo(input.license, FIELD_LIMITS.license),
    updatedLabel: trimTo(input.updatedLabel, FIELD_LIMITS.updatedLabel),
    status: input.status,
    ownerId: input.ownerId && input.ownerId.trim().length > 0 ? input.ownerId.trim() : uid,
  });

  try {
    await setDoc(doc(db, 'datasets', id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteDataset(id: string): Promise<void> {
  const path = `datasets/${id}`;
  try {
    await deleteDoc(doc(db, 'datasets', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveEditor(
  editor: Omit<EditorRecord, 'addedBy'> & { addedBy?: string },
  addedByUid: string,
): Promise<EditorRecord> {
  const uid = editor.uid.trim();
  const path = `editors/${uid}`;
  const payload: EditorRecord = stripUndefined({
    uid,
    email: trimTo(editor.email, FIELD_LIMITS.email),
    displayName: trimTo(editor.displayName, FIELD_LIMITS.displayName),
    role: trimTo(editor.role, FIELD_LIMITS.role),
    area: trimTo(editor.area, FIELD_LIMITS.area),
    active: Boolean(editor.active),
    addedBy: editor.addedBy && editor.addedBy.trim().length > 0 ? editor.addedBy.trim() : addedByUid,
  });

  try {
    await setDoc(doc(db, 'editors', uid), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteEditor(uid: string): Promise<void> {
  const path = `editors/${uid}`;
  try {
    await deleteDoc(doc(db, 'editors', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedPilotDataAsAdmin(uid: string): Promise<{
  publications: number;
  charts: number;
  events: number;
  datasets: number;
}> {
  await Promise.all([
    ...PILOT_PUBLICATIONS.map((pub) => savePublication(pub, uid)),
    ...PILOT_CHARTS.map((chart) => saveChart(chart, uid)),
    ...PILOT_EVENTS.map((ev) => saveEvent(ev, uid)),
    ...PILOT_DATASETS.map((ds) => saveDataset(ds, uid)),
  ]);

  return {
    publications: PILOT_PUBLICATIONS.length,
    charts: PILOT_CHARTS.length,
    events: PILOT_EVENTS.length,
    datasets: PILOT_DATASETS.length,
  };
}
