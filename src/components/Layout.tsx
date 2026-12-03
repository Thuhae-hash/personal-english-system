import React, { useMemo, useState } from 'react';
import {
  Home,
  Map,
  CalendarCheck,
  BookOpen,
  GraduationCap,
  BookMarked,
  FileText,
  Headphones,
  PenTool,
  Mic,
  Library,
  ClipboardCheck,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  Calendar,
  History,
  Settings,
  Search,
  Menu,
  X,
  ChevronRight,
  Play,
  Cloud,
  CloudOff,
  LogIn,
} from 'lucide-react';
import type { AppDatabaseState, NavRouteId } from '../types';
import type { SyncStatus } from '../services/syncService';
import { FOUNDATION_LESSONS } from '../content/foundationCurriculum';

interface NavGroup {
  groupLabel: string;
  items: {
    id: NavRouteId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[];
}

interface LayoutProps {
  activeRoute: NavRouteId;
  onNavigate: (route: NavRouteId, lessonId?: string) => void;
  state: AppDatabaseState;
  syncStatus: SyncStatus;
  userEmail: string | null;
  onTriggerSync: () => void;
  children: React.ReactNode;
}

export const ROUTE_TITLES: Record<
  NavRouteId,
  { group: string; label: string }
> = {
  dashboard: { group: 'HOME', label: 'Dashboard' },
  'learning-path': { group: 'HOME', label: 'My Learning Path' },
  'daily-plan': { group: 'HOME', label: 'Daily Study Plan' },
  'english-foundation': { group: 'LEARN', label: 'English Foundation' },
  'ielts-learning': { group: 'LEARN', label: 'IELTS Learning' },
  'vocabulary-notebook': { group: 'LEARN', label: 'Vocabulary Notebook' },
  'grammar-notebook': { group: 'LEARN', label: 'Grammar Notebook' },
  reading: { group: 'PRACTICE', label: 'Reading' },
  listening: { group: 'PRACTICE', label: 'Listening' },
  writing: { group: 'PRACTICE', label: 'Writing' },
  speaking: { group: 'PRACTICE', label: 'Speaking' },
  'practice-library': { group: 'PRACTICE', label: 'Practice Library' },
  'mock-tests': { group: 'PRACTICE', label: 'Mock Tests' },
  'error-bank': { group: 'REVIEW', label: 'Error Bank' },
  'review-center': { group: 'REVIEW', label: 'Review Center' },
  'progress-analytics': { group: 'REVIEW', label: 'Progress & Analytics' },
  'study-planner': { group: 'PERSONAL', label: 'Study Planner' },
  'study-history': { group: 'PERSONAL', label: 'Study History' },
  settings: { group: 'PERSONAL', label: 'Settings & Data Management' },
};

export const Layout: React.FC<LayoutProps> = ({
  activeRoute,
  onNavigate,
  state,
  syncStatus,
  userEmail,
  onTriggerSync,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dueVocabCount = useMemo(
    () =>
      state.vocabulary.filter(
        (v) => new Date(v.nextReviewAt).getTime() <= Date.now()
      ).length,
    [state.vocabulary]
  );

  const dueErrorCount = useMemo(
    () => state.errorBank.filter((e) => e.reviewStatus !== 'mastered').length,
    [state.errorBank]
  );

  const navGroups: NavGroup[] = [
    {
      groupLabel: 'HOME',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <Home size={16} /> },
        {
          id: 'learning-path',
          label: 'My Learning Path',
          icon: <Map size={16} />,
        },
        {
          id: 'daily-plan',
          label: 'Daily Study Plan',
          icon: <CalendarCheck size={16} />,
        },
      ],
    },
    {
      groupLabel: 'LEARN',
      items: [
        {
          id: 'english-foundation',
          label: 'English Foundation',
          icon: <BookOpen size={16} />,
        },
        {
          id: 'ielts-learning',
          label: 'IELTS Learning',
          icon: <GraduationCap size={16} />,
        },
        {
          id: 'vocabulary-notebook',
          label: 'Vocabulary Notebook',
          icon: <BookMarked size={16} />,
          badge: dueVocabCount,
        },
        {
          id: 'grammar-notebook',
          label: 'Grammar Notebook',
          icon: <FileText size={16} />,
          badge: state.grammarNotebook.length,
        },
      ],
    },
    {
      groupLabel: 'PRACTICE',
      items: [
        { id: 'reading', label: 'Reading', icon: <BookOpen size={16} /> },
        { id: 'listening', label: 'Listening', icon: <Headphones size={16} /> },
        { id: 'writing', label: 'Writing', icon: <PenTool size={16} /> },
        { id: 'speaking', label: 'Speaking', icon: <Mic size={16} /> },
        {
          id: 'practice-library',
          label: 'Practice Library',
          icon: <Library size={16} />,
        },
        {
          id: 'mock-tests',
          label: 'Mock Tests',
          icon: <ClipboardCheck size={16} />,
        },
      ],
    },
    {
      groupLabel: 'REVIEW',
      items: [
        {
          id: 'error-bank',
          label: 'Error Bank',
          icon: <AlertTriangle size={16} />,
          badge: dueErrorCount,
        },
        {
          id: 'review-center',
          label: 'Review Center',
          icon: <RefreshCw size={16} />,
        },
        {
          id: 'progress-analytics',
          label: 'Progress & Analytics',
          icon: <BarChart3 size={16} />,
        },
      ],
    },
    {
      groupLabel: 'PERSONAL',
      items: [
        {
          id: 'study-planner',
          label: 'Study Planner',
          icon: <Calendar size={16} />,
        },
        {
          id: 'study-history',
          label: 'Study History',
          icon: <History size={16} />,
        },
        {
          id: 'settings',
          label: 'Settings & Data',
          icon: <Settings size={16} />,
        },
      ],
    },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const lessonHits = FOUNDATION_LESSONS.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.moduleTitle.toLowerCase().includes(q)
    ).map((l) => ({
      id: l.id,
      type: 'Bài học Foundation',
      title: l.title,
      route: 'english-foundation' as NavRouteId,
      lessonId: l.id,
    }));

    const vocabHits = state.vocabulary
      .filter(
        (v) =>
          v.word.toLowerCase().includes(q) ||
          v.meaningVi.toLowerCase().includes(q)
      )
      .map((v) => ({
        id: v.id,
        type: 'Từ vựng',
        title: `${v.word} — ${v.meaningVi}`,
        route: 'vocabulary-notebook' as NavRouteId,
      }));

    const grammarHits = state.grammarNotebook
      .filter((g) => g.topic.toLowerCase().includes(q))
      .map((g) => ({
        id: g.id,
        type: 'Grammar Note',
        title: g.topic,
        route: 'grammar-notebook' as NavRouteId,
      }));

    return [...lessonHits, ...vocabHits, ...grammarHits].slice(0, 8);
  }, [searchQuery, state.vocabulary, state.grammarNotebook]);

  const routeMeta = ROUTE_TITLES[activeRoute];

  const handleSelectNav = (id: NavRouteId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const renderSyncControl = () => {
    if (syncStatus === 'unconfigured') {
      return (
        <button
          className="btn btn-sm"
          onClick={() => onNavigate('settings')}
          title="Cấu hình Firebase Spark"
        >
          <CloudOff size={14} /> Cục bộ (Chưa nối Cloud)
        </button>
      );
    }
    if (syncStatus === 'signed_out') {
      return (
        <button className="btn btn-sm" onClick={() => onNavigate('settings')}>
          <LogIn size={14} /> Đăng nhập đồng bộ
        </button>
      );
    }
    if (syncStatus === 'syncing') {
      return <span className="badge">Đang đồng bộ...</span>;
    }
    if (syncStatus === 'offline_pending') {
      return (
        <button className="btn btn-sm" onClick={onTriggerSync}>
          <CloudOff size={14} /> Chờ đồng bộ
        </button>
      );
    }
    if (syncStatus === 'error') {
      return (
        <button
          className="btn btn-sm"
          style={{ color: 'var(--danger)' }}
          onClick={() => onNavigate('settings')}
        >
          <CloudOff size={14} /> Lỗi đồng bộ
        </button>
      );
    }
    return (
      <button
        className="btn btn-sm"
        onClick={onTriggerSync}
        title={`Đã đồng bộ (${userEmail || 'Google'})`}
      >
        <Cloud size={14} color="var(--success)" /> Đã đồng bộ
      </button>
    );
  };

  return (
    <div className="app-layout">
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div
          className="sidebar-brand"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div className="sidebar-brand-title">Personal English System</div>
            <div className="sidebar-brand-sub">
              {state.profile.currentLevel} → Band{' '}
              {state.profile.targetOverallBand.toFixed(1)} (
              {state.profile.examType})
            </div>
          </div>
          {mobileOpen && (
            <button
              className="btn btn-sm"
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-groups" aria-label="Điều hướng chính">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="nav-group">
              <div className="nav-group-label">{group.groupLabel}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${
                    activeRoute === item.id ? 'active' : ''
                  }`}
                  onClick={() => handleSelectNav(item.id)}
                >
                  <span className="nav-item-left">
                    {item.icon}
                    <span className="nav-item-label">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="nav-count">{item.badge}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flex: 1,
            }}
          >
            <button
              className="btn btn-sm mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
            >
              <Menu size={18} />
            </button>

            <div className="topbar-search">
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm bài học, ngữ pháp, từ vựng..."
                aria-label="Tìm kiếm kiến thức"
              />
              {searchResults.length > 0 && (
                <div className="search-dropdown">
                  {searchResults.map((hit) => (
                    <div
                      key={hit.id}
                      className="search-hit"
                      onClick={() => {
                        onNavigate(
                          hit.route,
                          'lessonId' in hit && typeof hit.lessonId === 'string'
                            ? hit.lessonId
                            : undefined
                        );
                        setSearchQuery('');
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          color: 'var(--primary)',
                          fontWeight: 600,
                        }}
                      >
                        {hit.type}
                      </div>
                      <div>{hit.title}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            {renderSyncControl()}
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                onNavigate(
                  'english-foundation',
                  state.profile.lastLessonId || FOUNDATION_LESSONS[0].id
                )
              }
            >
              <Play size={14} /> Tiếp tục học
            </button>
          </div>
        </header>

        <main className="main-content">
          <div className="breadcrumb">
            <button onClick={() => onNavigate('dashboard')}>HOME</button>
            <ChevronRight size={14} />
            <span>{routeMeta.group}</span>
            <ChevronRight size={14} />
            <strong style={{ color: 'var(--text)' }}>{routeMeta.label}</strong>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};
