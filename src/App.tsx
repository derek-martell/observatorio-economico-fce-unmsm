import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertCircle } from 'lucide-react';
import type {
  EditorRecord,
  InquiryRecord,
  ObservatoryChart,
  ObservatoryEvent,
  OpenDataset,
  Publication,
  SubscriberRecord,
  TopicId,
} from './types/observatory';
import {
  auth,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import {
  checkIsEditor,
  getMySubscriber,
  subscribeAdminContent,
  subscribeMyInquiries,
  subscribePublicContent,
} from './lib/observatoryApi';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MacroStrip } from './components/MacroStrip';
import { PublicationsSection } from './components/PublicationsSection';
import { ArticleModal } from './components/ArticleModal';
import { ChartGallerySection } from './components/ChartGallerySection';
import { OpenDataSection } from './components/OpenDataSection';
import { EventsMediaSection } from './components/EventsMediaSection';
import { AboutGovernanceSection } from './components/AboutGovernanceSection';
import { CommunityFormsSection } from './components/CommunityFormsSection';
import { AdminPanelModal } from './components/AdminPanelModal';
import {
  AuthStatusBar,
  ToastRegion,
  type AuthNotice,
  type ToastMessage,
} from './components/AuthStatusBar';
import { Footer } from './components/Footer';

export function App() {
  // Public content state (strictly status == 'published' from database)
  const [publicPubs, setPublicPubs] = useState<Publication[]>([]);
  const [publicCharts, setPublicCharts] = useState<ObservatoryChart[]>([]);
  const [publicEvents, setPublicEvents] = useState<ObservatoryEvent[]>([]);
  const [publicDatasets, setPublicDatasets] = useState<OpenDataset[]>([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  // Navigation / modal UI state
  const [activeTopic, setActiveTopic] = useState<TopicId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPub, setSelectedPub] = useState<Publication | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  // Auth & user-scoped state
  const [user, setUser] = useState<User | null>(null);
  const [isEditor, setIsEditor] = useState(false);
  const [mySubscriber, setMySubscriber] = useState<SubscriberRecord | null>(null);
  const [myInquiries, setMyInquiries] = useState<InquiryRecord[]>([]);

  // Admin-scoped content state
  const [adminPubs, setAdminPubs] = useState<Publication[]>([]);
  const [adminCharts, setAdminCharts] = useState<ObservatoryChart[]>([]);
  const [adminEvents, setAdminEvents] = useState<ObservatoryEvent[]>([]);
  const [adminDatasets, setAdminDatasets] = useState<OpenDataset[]>([]);
  const [adminSubscribers, setAdminSubscribers] = useState<SubscriberRecord[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<InquiryRecord[]>([]);
  const [adminEditors, setAdminEditors] = useState<EditorRecord[]>([]);
  const [adminError, setAdminError] = useState<string | null>(null);

  // Feedback state
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const authRunRef = useRef(0);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), tone, text });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 5000);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Subscribe to public published content on mount
  useEffect(() => {
    let pubsReady = false;
    let chartsReady = false;
    let eventsReady = false;
    let datasetsReady = false;

    const markReady = () => {
      if (pubsReady && chartsReady && eventsReady && datasetsReady) {
        setPublicLoading(false);
      }
    };

    const unsub = subscribePublicContent({
      onPublications: (items) => {
        setPublicPubs(items);
        pubsReady = true;
        setPublicError(null);
        markReady();
      },
      onCharts: (items) => {
        setPublicCharts(items);
        chartsReady = true;
        setPublicError(null);
        markReady();
      },
      onEvents: (items) => {
        setPublicEvents(items);
        eventsReady = true;
        setPublicError(null);
        markReady();
      },
      onDatasets: (items) => {
        setPublicDatasets(items);
        datasetsReady = true;
        setPublicError(null);
        markReady();
      },
      onError: () => {
        setPublicLoading(false);
        setPublicError(
          'No pudimos actualizar el catálogo en este momento. Verifica tu conexión o recarga la página.',
        );
      },
    });

    return () => {
      unsub();
    };
  }, []);

  // Manage auth state and scope-gated realtime subscriptions
  useEffect(() => {
    let activeUnsubs: (() => void)[] = [];

    const cleanupUserListeners = () => {
      for (const fn of activeUnsubs) {
        try {
          fn();
        } catch {
          // Ignore teardown errors
        }
      }
      activeUnsubs = [];
    };

    const resetScopedState = () => {
      setIsEditor(false);
      setMySubscriber(null);
      setMyInquiries([]);
      setAdminPubs([]);
      setAdminCharts([]);
      setAdminEvents([]);
      setAdminDatasets([]);
      setAdminSubscribers([]);
      setAdminInquiries([]);
      setAdminEditors([]);
      setAdminError(null);
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      const runId = ++authRunRef.current;

      // Always tear down previous user/admin listeners BEFORE switching accounts or signing out
      cleanupUserListeners();
      resetScopedState();

      if (!currentUser) {
        setUser(null);
        return;
      }

      setUser(currentUser);

      void (async () => {
        // Attach user's own inquiries listener
        const unsubMyInq = subscribeMyInquiries(
          currentUser.uid,
          (items) => {
            if (authRunRef.current === runId) {
              setMyInquiries(items);
            }
          },
          () => {
            if (authRunRef.current === runId) {
              setAdminError('No pudimos cargar tu historial de consultas.');
            }
          },
        );
        activeUnsubs.push(unsubMyInq);

        // Fetch user's newsletter preferences
        try {
          const sub = await getMySubscriber(currentUser.uid);
          if (authRunRef.current === runId) {
            setMySubscriber(sub);
          }
        } catch {
          // Leave subscriber null if unavailable; form remains usable
        }

        // Check editorial privilege before attaching any privileged listeners
        let editorAllowed = false;
        try {
          editorAllowed = await checkIsEditor(
            currentUser.uid,
            currentUser.email ?? undefined,
            currentUser.emailVerified,
          );
        } catch {
          editorAllowed = false;
        }

        if (authRunRef.current !== runId) return;
        setIsEditor(editorAllowed);

        if (editorAllowed) {
          const unsubAdmin = subscribeAdminContent({
            onPublications: (items) => {
              if (authRunRef.current === runId) setAdminPubs(items);
            },
            onCharts: (items) => {
              if (authRunRef.current === runId) setAdminCharts(items);
            },
            onEvents: (items) => {
              if (authRunRef.current === runId) setAdminEvents(items);
            },
            onDatasets: (items) => {
              if (authRunRef.current === runId) setAdminDatasets(items);
            },
            onSubscribers: (items) => {
              if (authRunRef.current === runId) setAdminSubscribers(items);
            },
            onInquiries: (items) => {
              if (authRunRef.current === runId) setAdminInquiries(items);
            },
            onEditors: (items) => {
              if (authRunRef.current === runId) setAdminEditors(items);
            },
            onError: () => {
              if (authRunRef.current === runId) {
                setAdminError(
                  'Se produjo un error de permisos o conexión al sincronizar el panel editorial.',
                );
              }
            },
          });
          activeUnsubs.push(unsubAdmin);
        }
      })();
    });

    return () => {
      authRunRef.current += 1;
      unsubAuth();
      cleanupUserListeners();
    };
  }, []);

  const sortedPublicPubs = useMemo(
    () => [...publicPubs].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [publicPubs],
  );

  const featuredPub = useMemo(
    () => sortedPublicPubs.find((p) => p.featured) ?? sortedPublicPubs[0] ?? null,
    [sortedPublicPubs],
  );

  const latestPubs = useMemo(
    () => sortedPublicPubs.slice(0, 4),
    [sortedPublicPubs],
  );

  const featuredChart = useMemo(() => {
    const sorted = [...publicCharts].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    );
    return sorted.find((c) => c.featured) ?? sorted[0] ?? null;
  }, [publicCharts]);

  const handleSignIn = useCallback(async () => {
    const result = await signInWithGoogle();
    if (result.user) {
      setAuthNotice(null);
      showToast('Sesión iniciada correctamente.', 'success');
    } else if (result.errorMessage || result.needsStandaloneBrowser) {
      setAuthNotice({
        tone: 'warning',
        message:
          result.errorMessage ||
          'No se pudo abrir la ventana de inicio de sesión en este entorno.',
        needsStandaloneBrowser: Boolean(result.needsStandaloneBrowser),
      });
    }
    return result;
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setAuthNotice(null);
    showToast('Sesión cerrada correctamente.', 'info');
  }, [showToast]);

  const handleAuthWarning = useCallback(
    (message: string, needsStandaloneBrowser: boolean) => {
      setAuthNotice({
        tone: 'warning',
        message,
        needsStandaloneBrowser,
      });
    },
    [],
  );

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <Header
        activeTopic={activeTopic}
        onSelectTopic={setActiveTopic}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        isEditor={isEditor}
        onOpenAdmin={() => setAdminOpen(true)}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      <AuthStatusBar
        notice={authNotice}
        onDismiss={() => setAuthNotice(null)}
      />

      <main id="contenido-principal" tabIndex={-1}>
        <HeroSection
          featuredPub={featuredPub}
          latestPubs={latestPubs}
          featuredChart={featuredChart}
          onOpenPublication={setSelectedPub}
          onSelectTopic={setActiveTopic}
        />

        <MacroStrip />

        {publicError && (
          <div className="container" style={{ paddingBlockStart: 'var(--space-6)' }}>
            <div className="alert alert--error" role="alert">
              <AlertCircle size={18} style={{ flex: 'none', marginTop: '0.1rem' }} aria-hidden="true" />
              <span>{publicError}</span>
            </div>
          </div>
        )}

        <PublicationsSection
          publications={sortedPublicPubs}
          activeTopic={activeTopic}
          onSelectTopic={setActiveTopic}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenPublication={setSelectedPub}
          loading={publicLoading}
        />

        <ChartGallerySection
          charts={publicCharts}
          loading={publicLoading}
        />

        <OpenDataSection
          datasets={publicDatasets}
          loading={publicLoading}
        />

        <EventsMediaSection
          events={publicEvents}
          loading={publicLoading}
        />

        <AboutGovernanceSection />

        <CommunityFormsSection
          user={user}
          mySubscriber={mySubscriber}
          onSubscriberChange={setMySubscriber}
          onAuthWarning={handleAuthWarning}
          onNotify={showToast}
        />
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />

      <ArticleModal
        publication={selectedPub}
        onClose={() => setSelectedPub(null)}
      />

      <AdminPanelModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        isEditor={isEditor}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        mySubscriber={mySubscriber}
        onSubscriberChange={setMySubscriber}
        myInquiries={myInquiries}
        publications={adminPubs}
        charts={adminCharts}
        events={adminEvents}
        datasets={adminDatasets}
        subscribers={adminSubscribers}
        inquiries={adminInquiries}
        editors={adminEditors}
        adminError={adminError}
        onNotify={showToast}
      />

      <ToastRegion toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default App;
