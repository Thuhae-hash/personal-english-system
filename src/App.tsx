import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  AppDatabaseState,
  FoundationLesson,
  GrammarNoteItem,
  LessonProgressRecord,
  NavRouteId,
  VocabItem,
} from './types';
import { INITIAL_VOCAB_BANK } from './content/foundationCurriculum';
import {
  clearAllIndexedDbData,
  createInitialDatabaseState,
  loadAppState,
  loadUiFontPreference,
  saveAppState,
} from './services/dbService';
import {
  generateDailyPlanForToday,
  getTodayDateKey,
} from './services/plannerEngine';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './services/firebaseClient';
import {
  deleteAllUserFirestoreData,
  hasPendingSync,
  markPendingSync,
  pullAndMergeFromFirestore,
  pushDiffToFirestore,
  type SyncStatus,
} from './services/syncService';
import { Layout } from './components/Layout';
import { PhaseStatusPlaceholder } from './components/PhaseStatusPlaceholder';
import { DashboardPage } from './pages/DashboardPage';
import { LearningPathPage } from './pages/LearningPathPage';
import { EnglishFoundationPage } from './pages/EnglishFoundationPage';
import { VocabularyNotebookPage } from './pages/VocabularyNotebookPage';
import { GrammarNotebookPage } from './pages/GrammarNotebookPage';
import { DailyPlannerPage } from './pages/DailyPlannerPage';
import { SettingsAndDataPage } from './pages/SettingsAndDataPage';

export function App() {
  const [state, setState] = useState<AppDatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeRoute, setActiveRoute] = useState<NavRouteId>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string | undefined>(
    undefined
  );

  // Firebase Auth & Sync states
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    isFirebaseConfigured() ? 'signed_out' : 'unconfigured'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState('');

  const stateRef = useRef<AppDatabaseState | null>(null);
  const lastPushedRef = useRef<AppDatabaseState | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadUiFontPreference();
    loadAppState(INITIAL_VOCAB_BANK)
      .then((loaded) => {
        const todayKey = getTodayDateKey();
        if (!loaded.dailyPlans[todayKey]) {
          loaded.dailyPlans[todayKey] = generateDailyPlanForToday(loaded);
        }
        stateRef.current = loaded;
        setState(loaded);
        setActiveRoute(loaded.profile.lastVisitedRoute || 'dashboard');
        setActiveLessonId(loaded.profile.lastLessonId);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(
          err instanceof Error ? err.message : 'Không thể tải dữ liệu học tập.'
        );
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const unsub = subscribeAuthState((user) => {
      setAuthUser(user);
      if (!isFirebaseConfigured()) {
        setSyncStatus('unconfigured');
      } else if (!user) {
        setSyncStatus('signed_out');
      }
    });
    return () => unsub();
  }, []);

  const performFullMergeSync = useCallback(async (uid: string) => {
    if (!stateRef.current || !isFirebaseConfigured()) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      markPendingSync(uid);
      setSyncStatus('offline_pending');
      return;
    }
    setSyncStatus('syncing');
    setSyncError('');
    try {
      const merged = await pullAndMergeFromFirestore(uid, stateRef.current);
      stateRef.current = merged;
      lastPushedRef.current = merged;
      setState(merged);
      await saveAppState(merged);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      markPendingSync(uid);
      setSyncStatus('error');
      setSyncError(
        err instanceof Error
          ? err.message
          : 'Không thể đồng bộ với Cloud Firestore.'
      );
    }
  }, []);

  useEffect(() => {
    if (!loading && authUser && isFirebaseConfigured()) {
      performFullMergeSync(authUser.uid);
    }
  }, [loading, authUser, performFullMergeSync]);

  useEffect(() => {
    const handleOnline = () => {
      if (authUser && isFirebaseConfigured() && hasPendingSync(authUser.uid)) {
        performFullMergeSync(authUser.uid);
      }
    };
    const handleOffline = () => {
      if (authUser && isFirebaseConfigured()) {
        setSyncStatus('offline_pending');
      }
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [authUser, performFullMergeSync]);

  const commitState = (next: AppDatabaseState) => {
    stateRef.current = next;
    setState(next);
    saveAppState(next).catch(() => {});

    if (authUser && isFirebaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        markPendingSync(authUser.uid);
        setSyncStatus('offline_pending');
        return;
      }
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      setSyncStatus('syncing');
      syncTimerRef.current = window.setTimeout(async () => {
        try {
          await pushDiffToFirestore(authUser.uid, lastPushedRef.current, next);
          lastPushedRef.current = next;
          markPendingSync(null);
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
          setSyncError('');
        } catch (err) {
          markPendingSync(authUser.uid);
          setSyncStatus('error');
          setSyncError(
            err instanceof Error
              ? err.message
              : 'Lỗi đẩy thay đổi lên Firestore.'
          );
        }
      }, 650);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          padding: '48px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
        }}
      >
        Đang tải hệ thống học tập cá nhân từ IndexedDB...
      </div>
    );
  }

  if (loadError || !state) {
    return (
      <div style={{ padding: '48px', maxWidth: '520px', margin: '0 auto' }}>
        <div className="notice-box danger">
          <strong>Lỗi khởi tạo:</strong> {loadError || 'Không xác định.'}
        </div>
      </div>
    );
  }

  const todayKey = getTodayDateKey();
  const todayPlan =
    state.dailyPlans[todayKey] || generateDailyPlanForToday(state);

  const handleNavigate = (route: NavRouteId, lessonId?: string) => {
    setActiveRoute(route);
    if (lessonId) setActiveLessonId(lessonId);
    commitState({
      ...state,
      profile: {
        ...state.profile,
        lastVisitedRoute: route,
        lastLessonId: lessonId || state.profile.lastLessonId,
      },
    });
  };

  const handleUpdateLessonProgress = (
    lessonId: string,
    record: LessonProgressRecord
  ) => {
    commitState({
      ...state,
      lessonProgress: { ...state.lessonProgress, [lessonId]: record },
    });
  };

  const handleSaveGrammarFromLesson = (lesson: FoundationLesson) => {
    if (!lesson.keyGrammarNote) return;
    const exists = state.grammarNotebook.some(
      (n) => n.topic === lesson.keyGrammarNote?.topic
    );
    if (exists) return;
    const now = new Date().toISOString();
    const note: GrammarNoteItem = {
      id: `gn_${lesson.id}_${Date.now()}`,
      topic: lesson.keyGrammarNote.topic,
      formula: lesson.keyGrammarNote.formula,
      usage: lesson.keyGrammarNote.usage,
      example: lesson.keyGrammarNote.example,
      commonMistakes: lesson.keyGrammarNote.commonMistake,
      ieltsApplication: lesson.keyGrammarNote.ieltsApplication,
      sourceSkill: `Foundation: ${lesson.title}`,
      relatedErrorIds: [],
      reviewStatus: 'new',
      createdAt: now,
      updatedAt: now,
    };
    commitState({
      ...state,
      grammarNotebook: [note, ...state.grammarNotebook],
    });
  };

  const handleQuickSaveVocab = (
    word: string,
    meaningVi: string,
    exampleSentence: string,
    sourceTitle: string
  ) => {
    const now = new Date().toISOString();
    const newItem: VocabItem = {
      id: `voc_${Date.now()}`,
      word,
      ipa: '',
      partOfSpeech: 'phrase',
      meaningVi,
      definitionEn: '',
      exampleSentence,
      collocations: [],
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      paraphrases: [],
      topic: 'English Foundation',
      difficulty: state.profile.currentLevel,
      originalSource: {
        skill: 'English Foundation',
        title: sourceTitle,
        sentence: exampleSentence,
        dateAdded: now.slice(0, 10),
      },
      status: 'new',
      intervalDays: 0,
      nextReviewAt: now,
      reviewHistory: [],
    };
    commitState({ ...state, vocabulary: [newItem, ...state.vocabulary] });
  };

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return (
          <DashboardPage
            state={state}
            todayPlan={todayPlan}
            onNavigate={handleNavigate}
          />
        );
      case 'learning-path':
        return <LearningPathPage state={state} onNavigate={handleNavigate} />;
      case 'daily-plan':
      case 'study-planner':
        return (
          <DailyPlannerPage
            state={state}
            todayPlan={todayPlan}
            onUpdatePlan={(plan) =>
              commitState({
                ...state,
                dailyPlans: { ...state.dailyPlans, [plan.dateKey]: plan },
              })
            }
            onRegeneratePlan={() => {
              const fresh = generateDailyPlanForToday(state);
              commitState({
                ...state,
                dailyPlans: { ...state.dailyPlans, [fresh.dateKey]: fresh },
              });
            }}
            onNavigate={handleNavigate}
          />
        );
      case 'english-foundation':
        return (
          <EnglishFoundationPage
            state={state}
            selectedLessonId={activeLessonId}
            onSelectLesson={(id) => setActiveLessonId(id)}
            onUpdateProgress={handleUpdateLessonProgress}
            onSaveGrammarNote={handleSaveGrammarFromLesson}
            onQuickSaveVocab={handleQuickSaveVocab}
          />
        );
      case 'vocabulary-notebook':
        return (
          <VocabularyNotebookPage
            state={state}
            onSaveVocabItem={(item) =>
              commitState({ ...state, vocabulary: [item, ...state.vocabulary] })
            }
            onUpdateVocabItem={(item) =>
              commitState({
                ...state,
                vocabulary: state.vocabulary.map((v) =>
                  v.id === item.id ? item : v
                ),
              })
            }
          />
        );
      case 'grammar-notebook':
        return (
          <GrammarNotebookPage
            state={state}
            onAddNote={(note) =>
              commitState({
                ...state,
                grammarNotebook: [note, ...state.grammarNotebook],
              })
            }
            onUpdateNote={(note) =>
              commitState({
                ...state,
                grammarNotebook: state.grammarNotebook.map((g) =>
                  g.id === note.id ? note : g
                ),
              })
            }
          />
        );
      case 'settings':
        return (
          <SettingsAndDataPage
            state={state}
            authUser={
              authUser
                ? {
                    uid: authUser.uid,
                    email: authUser.email,
                    displayName: authUser.displayName,
                  }
                : null
            }
            syncStatus={syncStatus}
            lastSyncedAt={lastSyncedAt}
            syncError={syncError}
            onSignInGoogle={async () => {
              await signInWithGoogle();
            }}
            onSignOutGoogle={async () => {
              await signOutUser();
              lastPushedRef.current = null;
            }}
            onSyncNow={async () => {
              if (authUser) await performFullMergeSync(authUser.uid);
            }}
            onUpdateProfile={(profile) => commitState({ ...state, profile })}
            onReplaceState={(next) => commitState(next)}
            onResetAll={(includeCloud) => {
              clearAllIndexedDbData().then(async () => {
                if (includeCloud && authUser) {
                  await deleteAllUserFirestoreData(authUser.uid);
                }
                const fresh = createInitialDatabaseState(INITIAL_VOCAB_BANK);
                fresh.dailyPlans[todayKey] = generateDailyPlanForToday(fresh);
                lastPushedRef.current = null;
                commitState(fresh);
              });
            }}
          />
        );
      case 'ielts-learning':
        return (
          <PhaseStatusPlaceholder
            title="IELTS Learning (Chiến thuật & Kiến thức chuyên sâu)"
            phaseLabel="Phase 3"
            status="Pending Configuration"
            description="Hướng dẫn chiến thuật từng dạng câu hỏi Reading, Listening, Writing Task 1–2 và Speaking Part 1–3."
            plannedFeatures={[
              'Chiến thuật Skimming/Scanning & T/F/NG',
              'Nhận diện Distractor Listening',
              'Cấu trúc Writing Task 1 (Charts/Maps/Process) & Task 2',
            ]}
            state={state}
            onNavigate={handleNavigate}
          />
        );
      case 'reading':
      case 'listening':
      case 'writing':
      case 'speaking':
      case 'practice-library':
      case 'mock-tests':
        return (
          <PhaseStatusPlaceholder
            title={`Phân hệ luyện tập: ${activeRoute.toUpperCase()}`}
            phaseLabel="Phase 3"
            status="Pending Configuration"
            description="Môi trường luyện tập 4 kỹ năng IELTS và Mock Tests với bằng chứng trích dẫn chi tiết."
            plannedFeatures={[
              'Reading: Chia đôi màn hình, highlight, lưu từ kèm ngữ cảnh đoạn/câu, giải thích đáp án nhiễu',
              'Listening: 4 Sections, audio player, phân loại 8 nhóm lỗi sai (không tự bịa timestamp)',
              'Writing & Speaking: Lưu lịch sử từng lần nộp không ghi đè, thu âm lưu IndexedDB (tuân thủ Spark Plan)',
            ]}
            state={state}
            onNavigate={handleNavigate}
          />
        );
      case 'error-bank':
      case 'review-center':
      case 'progress-analytics':
      case 'study-history':
        return (
          <PhaseStatusPlaceholder
            title={`Phân hệ phân tích & ôn tập: ${activeRoute}`}
            phaseLabel="Phase 4"
            status="Pending Configuration"
            description="Tổng hợp lỗi lặp lại, Trung tâm ôn tập thích ứng, Thống kê năng lực thực chất và AI Feedback Engine (2 Modes)."
            plannedFeatures={[
              'AI Feedback Mode 1 (Firebase AI Logic Gemini Free Tier) + Mode 2 (External Gemini JSON Import)',
              'Error Bank liên kết ngược lại bài học English Foundation',
              'Biểu đồ tiến bộ thực chất dựa trên kết quả làm bài & sửa lỗi',
            ]}
            state={state}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <Layout
      activeRoute={activeRoute}
      onNavigate={handleNavigate}
      state={state}
      syncStatus={syncStatus}
      userEmail={authUser?.email || null}
      onTriggerSync={() => {
        if (authUser) performFullMergeSync(authUser.uid);
        else handleNavigate('settings');
      }}
    >
      {renderPage()}
    </Layout>
  );
}

export default App;
