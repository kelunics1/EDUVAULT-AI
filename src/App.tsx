import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  CalendarDays,
  Compass,
  FileCheck2,
  FileText,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { AdminConsole } from './components/AdminConsole';
import { AiQuizStudio } from './components/AiQuizStudio';
import { AiReviewerStudio } from './components/AiReviewerStudio';
import { AiTutorWorkspace } from './components/AiTutorWorkspace';
import { AuthGate } from './components/AuthGate';
import { BookmarksView } from './components/BookmarksView';
import { CourseLibraryView } from './components/CourseLibraryView';
import { FlashcardsStudio } from './components/FlashcardsStudio';
import { LearningResourcesView } from './components/LearningResourcesView';
import { LessonViewer } from './components/LessonViewer';
import { MyLearningAndProgress } from './components/MyLearningAndProgress';
import { SafeImage } from './components/SafeImage';
import { SettingsView } from './components/SettingsView';
import { StudentDashboard } from './components/StudentDashboard';
import {
  DEMO_ACADEMIC_YEARS,
  DEMO_CHAPTERS,
  DEMO_LESSONS,
  DEMO_PROGRAMS,
  DEMO_RESOURCES,
  DEMO_SUBJECTS,
} from './data/demoCurriculum';
import { auth, googleProvider } from './lib/firebase';
import {
  ensureUserProfile,
  fetchCurriculumBundle,
  fetchStudentWorkspaceData,
  recordLessonOpened,
  seedDemoCurriculum,
  toggleBookmarkItem,
  toggleLessonCompletion,
} from './lib/firestoreService';
import type {
  AcademicYearItem,
  AiChatConversationItem,
  AppRoute,
  BookmarkItem,
  ChapterItem,
  FlashcardSetItem,
  LearningResourceItem,
  LessonItem,
  ProgramItem,
  QuizAttemptItem,
  SavedReviewerItem,
  StudentProgressItem,
  SubjectItem,
  UserProfile,
} from './types/eduVault';

const STUDENT_NAV: Array<{ id: AppRoute; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'explore-years', label: 'Explore Years', icon: Compass },
  { id: 'course-library', label: 'Course Library', icon: Library },
  { id: 'my-learning', label: 'My Learning', icon: GraduationCap },
  { id: 'ai-tutor', label: 'AI Tutor', icon: MessageSquare },
  { id: 'ai-reviewer', label: 'AI Reviewer Generator', icon: FileText },
  { id: 'ai-quiz', label: 'AI Quiz Generator', icon: HelpCircle },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'learning-resources', label: 'Learning Resources', icon: FolderOpen },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'progress-tracker', label: 'Progress Tracker', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const ADMIN_NAV: Array<{ id: AppRoute; label: string; icon: typeof Shield }> = [
  { id: 'admin-dashboard', label: 'Admin Dashboard', icon: Shield },
  { id: 'admin-programs', label: 'Manage Programs', icon: BookOpen },
  { id: 'admin-years', label: 'Manage Academic Years', icon: CalendarDays },
  { id: 'admin-subjects', label: 'Manage Subjects', icon: Layers },
  { id: 'admin-lessons', label: 'Manage Lessons', icon: FileText },
  { id: 'admin-materials', label: 'Manage Learning Materials', icon: Upload },
  { id: 'admin-users', label: 'Manage Users', icon: Users },
  { id: 'admin-review', label: 'Content Review', icon: FileCheck2 },
  { id: 'admin-analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'admin-settings', label: 'System Settings', icon: Sliders },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [workspaceNotice, setWorkspaceNotice] = useState<string | null>(null);

  // Navigation & cross-tool state
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedYearFilter, setSelectedYearFilter] = useState<number | 'all'>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);

  // Contextual AI studio handoffs
  const [toolLesson, setToolLesson] = useState<LessonItem | null>(null);
  const [quizSubject, setQuizSubject] = useState<SubjectItem | null>(null);
  const [customToolSource, setCustomToolSource] = useState<{
    title: string;
    text: string;
    lessonId?: string;
  } | null>(null);
  const [initialReviewerId, setInitialReviewerId] = useState<string | null>(null);
  const [initialFlashcardSetId, setInitialFlashcardSetId] = useState<string | null>(null);

  // Curriculum state
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYearItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [resources, setResources] = useState<LearningResourceItem[]>([]);
  const [isSampleFallback, setIsSampleFallback] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Student private state
  const [progress, setProgress] = useState<StudentProgressItem[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptItem[]>([]);
  const [savedReviewers, setSavedReviewers] = useState<SavedReviewerItem[]>([]);
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSetItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [chatHistory, setChatHistory] = useState<AiChatConversationItem[]>([]);

  const loadCurriculum = useCallback(async (isAdmin: boolean) => {
    const bundle = await fetchCurriculumBundle(isAdmin);
    if (bundle.subjects.length === 0) {
      setPrograms(DEMO_PROGRAMS);
      setAcademicYears(DEMO_ACADEMIC_YEARS);
      setSubjects(DEMO_SUBJECTS);
      setChapters(DEMO_CHAPTERS);
      setLessons(DEMO_LESSONS);
      setResources(DEMO_RESOURCES);
      setIsSampleFallback(true);
    } else {
      setPrograms(bundle.programs.length ? bundle.programs : DEMO_PROGRAMS);
      setAcademicYears(bundle.academicYears.length ? bundle.academicYears : DEMO_ACADEMIC_YEARS);
      setSubjects(bundle.subjects);
      setChapters(bundle.chapters);
      setLessons(bundle.lessons);
      setResources(bundle.resources);
      setIsSampleFallback(false);
    }
  }, []);

  const loadUserWorkspace = useCallback(
    async (userProfile: UserProfile) => {
      setWorkspaceLoading(true);
      setWorkspaceError(null);
      try {
        await loadCurriculum(userProfile.role === 'admin');
        const studentData = await fetchStudentWorkspaceData(userProfile.uid);
        setProgress(studentData.progress);
        setQuizAttempts(studentData.quizAttempts);
        setSavedReviewers(studentData.savedReviewers);
        setFlashcardSets(studentData.flashcardSets);
        setBookmarks(studentData.bookmarks);
        setChatHistory(studentData.chatHistory);
      } catch (err) {
        setWorkspaceError(
          err instanceof Error ? err.message : 'Unable to load EDUVAULT AI workspace data.',
        );
      } finally {
        setWorkspaceLoading(false);
      }
    },
    [loadCurriculum],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      if (!fbUser.emailVerified) {
        setProfile(null);
        setAuthError('Your Google account email must be verified before signing in to EDUVAULT AI.');
        setAuthReady(true);
        return;
      }
      try {
        setAuthError(null);
        const userProfile = await ensureUserProfile({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
          emailVerified: fbUser.emailVerified,
        });
        setProfile(userProfile);
        setAuthReady(true);
        if (userProfile.accountStatus === 'active') {
          await loadUserWorkspace(userProfile);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Unable to verify your user profile. Please try signing in again.',
        );
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [loadUserWorkspace]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProfile(null);
    setActiveLesson(null);
    setSelectedSubjectId(null);
    setRoute('dashboard');
  };

  const handleNavigate = (nextRoute: AppRoute) => {
    // Enforce admin role separation
    if (nextRoute.startsWith('admin-') && profile?.role !== 'admin') {
      setRoute('dashboard');
      return;
    }
    setActiveLesson(null);
    setInitialReviewerId(null);
    setInitialFlashcardSetId(null);
    setWorkspaceNotice(null);
    setRoute(nextRoute);
    setMobileMenuOpen(false);
  };

  const handleSeedDemo = async () => {
    if (!profile || profile.role !== 'admin') return;
    setSeeding(true);
    setWorkspaceError(null);
    setWorkspaceNotice(null);
    try {
      await seedDemoCurriculum(profile.uid, profile.fullName);
      await loadCurriculum(true);
      setWorkspaceNotice('Sample BS CpE curriculum has been published to Firestore.');
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to initialize sample curriculum.',
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleOpenYear = (yearNumber: number) => {
    setActiveLesson(null);
    setSelectedSubjectId(null);
    setSelectedYearFilter(yearNumber);
    setRoute('course-library');
  };

  const handleOpenSubject = (subjectId: string) => {
    setActiveLesson(null);
    setSelectedSubjectId(subjectId);
    setRoute('course-library');
  };

  const handleOpenLesson = async (lesson: LessonItem) => {
    setActiveLesson(lesson);
    setSelectedSubjectId(lesson.subjectId);
    setRoute('course-library');
    setMobileMenuOpen(false);

    if (!profile) return;
    const sub = subjects.find((s) => s.subjectId === lesson.subjectId);
    const existing = progress.find((p) => p.lessonId === lesson.lessonId);
    try {
      const updated = await recordLessonOpened(
        profile.uid,
        lesson,
        sub?.subjectName || 'Computer Engineering',
        existing,
      );
      setProgress((prev) => {
        const filtered = prev.filter((p) => p.lessonId !== lesson.lessonId);
        return [updated, ...filtered];
      });
    } catch {
      // Non-blocking progress log error
    }
  };

  const handleToggleLessonComplete = async (lesson: LessonItem, completed: boolean) => {
    if (!profile) return;
    const sub = subjects.find((s) => s.subjectId === lesson.subjectId);
    const existing = progress.find((p) => p.lessonId === lesson.lessonId);
    const updated = await toggleLessonCompletion(
      profile.uid,
      lesson,
      sub?.subjectName || 'Computer Engineering',
      completed,
      existing,
    );
    setProgress((prev) => {
      const filtered = prev.filter((p) => p.lessonId !== lesson.lessonId);
      return [updated, ...filtered];
    });
  };

  const handleToggleBookmark = async (
    payload: Omit<BookmarkItem, 'bookmarkId' | 'studentId' | 'createdAt'>,
  ) => {
    if (!profile) return;
    try {
      const existing = bookmarks.find(
        (b) => b.contentType === payload.contentType && b.contentId === payload.contentId,
      );
      const res = await toggleBookmarkItem(profile.uid, payload, existing);
      if (res.added && res.bookmark) {
        setBookmarks((prev) => [res.bookmark!, ...prev]);
      } else if (!res.added && existing) {
        setBookmarks((prev) => prev.filter((b) => b.bookmarkId !== existing.bookmarkId));
      }
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to update bookmark.',
      );
    }
  };

  const handleOpenBookmark = (bm: BookmarkItem) => {
    if (bm.contentType === 'lesson') {
      const les = lessons.find((l) => l.lessonId === bm.contentId);
      if (les) void handleOpenLesson(les);
      return;
    }
    if (bm.contentType === 'subject') {
      handleOpenSubject(bm.contentId);
      return;
    }
    if (bm.contentType === 'resource') {
      handleNavigate('learning-resources');
      return;
    }
    if (bm.contentType === 'reviewer') {
      setActiveLesson(null);
      setInitialFlashcardSetId(null);
      setInitialReviewerId(bm.contentId);
      setRoute('ai-reviewer');
      setMobileMenuOpen(false);
      return;
    }
    if (bm.contentType === 'flashcard_set') {
      setActiveLesson(null);
      setInitialReviewerId(null);
      setInitialFlashcardSetId(bm.contentId);
      setRoute('flashcards');
      setMobileMenuOpen(false);
    }
  };

  const routeTitle = useMemo(() => {
    if (activeLesson) return activeLesson.lessonTitle;
    const found = [...STUDENT_NAV, ...ADMIN_NAV].find((n) => n.id === route);
    return found?.label || 'Dashboard';
  }, [activeLesson, route]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-700">Initializing EDUVAULT AI...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <AuthGate onSignIn={handleSignIn} errorMessage={authError} />;
  }

  if (profile.accountStatus === 'suspended') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <Shield className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="font-display text-xl font-bold text-slate-900">Account Suspended</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your EDUVAULT AI account ({profile.email}) is currently suspended. Contact a platform administrator for access restoration.
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-200">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between gap-2">
        <div>
          <span className="font-display text-base font-bold tracking-tight text-white block">
            EDUVAULT AI
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            BS CpE · 4-Year Library
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Learning Workspace
          </p>
          <div className="space-y-0.5">
            {STUDENT_NAV.map((item) => {
              const Icon = item.icon;
              const active = !activeLesson && route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Administration Section (strictly visible ONLY to administrators) */}
        {profile.role === 'admin' && (
          <div className="pt-4 border-t border-slate-800">
            <p className="px-3 mb-2 text-[11px] font-mono uppercase tracking-wider text-amber-300">
              Administration
            </p>
            <div className="space-y-0.5">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = !activeLesson && route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                      active
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Account Footer */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center gap-3">
          {profile.profileImage ? (
            <SafeImage
              src={profile.profileImage}
              alt={profile.fullName}
              className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
              fallbackLabel={profile.fullName.slice(0, 2).toUpperCase()}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-white shrink-0">
              {profile.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{profile.fullName}</p>
            <p className="text-[11px] text-slate-400 capitalize truncate">
              {profile.role} · Year {profile.selectedYear}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-medium text-slate-300 bg-slate-800 rounded-lg hover:bg-slate-700 hover:text-white transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-slate-800 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-[270px] h-full shadow-xl">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-slate-900/50"
            aria-label="Close sidebar overlay"
          />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (3-zone layout) */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-slate-500 truncate">
                EDUVAULT AI · {profile.academicProgram}
              </p>
              <p className="text-sm font-semibold text-slate-900 truncate">{routeTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('ai-tutor')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Tutor
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            >
              Year {profile.selectedYear} Focus
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {workspaceError && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {workspaceError}
            </div>
          )}
          {workspaceNotice && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              {workspaceNotice}
            </div>
          )}

          {workspaceLoading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <div className="w-7 h-7 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-600">Loading your curriculum and study progress...</p>
            </div>
          ) : activeLesson ? (
            <LessonViewer
              key={activeLesson.lessonId}
              lesson={activeLesson}
              subject={subjects.find((s) => s.subjectId === activeLesson.subjectId)}
              subjectLessons={lessons.filter((l) => l.subjectId === activeLesson.subjectId)}
              resources={resources}
              progress={progress.find((p) => p.lessonId === activeLesson.lessonId)}
              isBookmarked={bookmarks.some(
                (b) => b.contentType === 'lesson' && b.contentId === activeLesson.lessonId,
              )}
              onBackToSubject={() => {
                setSelectedSubjectId(activeLesson.subjectId);
                setActiveLesson(null);
              }}
              onNavigateLesson={(les) => void handleOpenLesson(les)}
              onToggleBookmark={(payload) => void handleToggleBookmark(payload)}
              onToggleComplete={handleToggleLessonComplete}
              onOpenAiTutorPage={(les) => {
                setToolLesson(les);
                setActiveLesson(null);
                setRoute('ai-tutor');
              }}
              onGenerateReviewer={(les) => {
                setToolLesson(les);
                setCustomToolSource(null);
                setActiveLesson(null);
                setRoute('ai-reviewer');
              }}
              onGenerateQuiz={(les) => {
                setToolLesson(les);
                setQuizSubject(null);
                setCustomToolSource(null);
                setActiveLesson(null);
                setRoute('ai-quiz');
              }}
            />
          ) : route === 'dashboard' ? (
            <StudentDashboard
              profile={profile}
              academicYears={academicYears}
              subjects={subjects}
              lessons={lessons}
              progress={progress}
              quizAttempts={quizAttempts}
              bookmarks={bookmarks}
              savedReviewers={savedReviewers}
              flashcardSets={flashcardSets}
              isSampleFallback={isSampleFallback}
              onNavigate={handleNavigate}
              onOpenYear={handleOpenYear}
              onOpenSubject={handleOpenSubject}
              onOpenLesson={(les) => void handleOpenLesson(les)}
              onSeedSampleCurriculum={profile.role === 'admin' ? handleSeedDemo : undefined}
              seeding={seeding}
            />
          ) : route === 'explore-years' || route === 'course-library' ? (
            <CourseLibraryView
              mode={route}
              academicYears={academicYears}
              subjects={subjects}
              chapters={chapters}
              lessons={lessons}
              resources={resources}
              progress={progress}
              bookmarks={bookmarks}
              selectedYearFilter={selectedYearFilter}
              selectedSubjectId={selectedSubjectId}
              onSelectYearFilter={setSelectedYearFilter}
              onSelectSubject={setSelectedSubjectId}
              onOpenLesson={(les) => void handleOpenLesson(les)}
              onStartQuizForSubject={(sub) => {
                setQuizSubject(sub);
                setToolLesson(null);
                setCustomToolSource(null);
                handleNavigate('ai-quiz');
              }}
              onToggleBookmark={(payload) => void handleToggleBookmark(payload)}
            />
          ) : route === 'my-learning' || route === 'progress-tracker' ? (
            <MyLearningAndProgress
              mode={route}
              subjects={subjects}
              chapters={chapters}
              lessons={lessons}
              progress={progress}
              quizAttempts={quizAttempts}
              savedReviewers={savedReviewers}
              flashcardSets={flashcardSets}
              onOpenLesson={(les) => void handleOpenLesson(les)}
            />
          ) : route === 'ai-tutor' ? (
            <AiTutorWorkspace
              studentId={profile.uid}
              lessons={lessons}
              subjects={subjects}
              chatHistory={chatHistory}
              initialLesson={toolLesson}
              onChatSaved={(convo) =>
                setChatHistory((prev) => [
                  convo,
                  ...prev.filter((c) => c.conversationId !== convo.conversationId),
                ])
              }
            />
          ) : route === 'ai-reviewer' ? (
            <AiReviewerStudio
              studentId={profile.uid}
              subjects={subjects}
              chapters={chapters}
              lessons={lessons}
              savedReviewers={savedReviewers}
              initialLesson={toolLesson}
              initialCustomSource={customToolSource}
              initialReviewerId={initialReviewerId}
              onReviewerSaved={(item) =>
                setSavedReviewers((prev) => [
                  item,
                  ...prev.filter((r) => r.reviewerId !== item.reviewerId),
                ])
              }
              onReviewerDeleted={(id) =>
                setSavedReviewers((prev) => prev.filter((r) => r.reviewerId !== id))
              }
              onSendToFlashcards={(title, text, lessonId) => {
                setCustomToolSource({ title, text, lessonId });
                setToolLesson(null);
                handleNavigate('flashcards');
              }}
              onSendToQuiz={(title, text, lessonId) => {
                setCustomToolSource({ title, text, lessonId });
                setToolLesson(null);
                setQuizSubject(null);
                handleNavigate('ai-quiz');
              }}
              onBookmarkReviewer={(rev) =>
                void handleToggleBookmark({
                  contentType: 'reviewer',
                  contentId: rev.reviewerId,
                  title: rev.title,
                  subtitle: `${rev.reviewerType} · ${rev.difficulty}`,
                })
              }
            />
          ) : route === 'ai-quiz' ? (
            <AiQuizStudio
              studentId={profile.uid}
              subjects={subjects}
              chapters={chapters}
              lessons={lessons}
              quizAttempts={quizAttempts}
              initialLesson={toolLesson}
              initialSubject={quizSubject}
              initialCustomSource={customToolSource}
              onAttemptSaved={(attempt) => setQuizAttempts((prev) => [attempt, ...prev])}
            />
          ) : route === 'flashcards' ? (
            <FlashcardsStudio
              studentId={profile.uid}
              lessons={lessons}
              savedReviewers={savedReviewers}
              flashcardSets={flashcardSets}
              initialLesson={toolLesson}
              initialCustomSource={customToolSource}
              initialFlashcardSetId={initialFlashcardSetId}
              onDeckSaved={(deck) =>
                setFlashcardSets((prev) => [
                  deck,
                  ...prev.filter((f) => f.flashcardSetId !== deck.flashcardSetId),
                ])
              }
              onDeckDeleted={(id) =>
                setFlashcardSets((prev) => prev.filter((f) => f.flashcardSetId !== id))
              }
              onBookmarkDeck={(deck) =>
                void handleToggleBookmark({
                  contentType: 'flashcard_set',
                  contentId: deck.flashcardSetId,
                  title: deck.title,
                  subtitle: `${deck.cards.length} cards`,
                })
              }
            />
          ) : route === 'learning-resources' ? (
            <LearningResourcesView
              studentId={profile.uid}
              subjects={subjects}
              resources={resources}
              bookmarks={bookmarks}
              onToggleBookmark={(payload) => void handleToggleBookmark(payload)}
              onSendToReviewer={(title, text) => {
                setCustomToolSource({ title, text });
                setToolLesson(null);
                handleNavigate('ai-reviewer');
              }}
              onSendToQuiz={(title, text) => {
                setCustomToolSource({ title, text });
                setToolLesson(null);
                setQuizSubject(null);
                handleNavigate('ai-quiz');
              }}
              onSendToFlashcards={(title, text) => {
                setCustomToolSource({ title, text });
                setToolLesson(null);
                handleNavigate('flashcards');
              }}
            />
          ) : route === 'bookmarks' ? (
            <BookmarksView
              bookmarks={bookmarks}
              onOpenBookmark={handleOpenBookmark}
              onRemoveBookmark={async (bm) => {
                await handleToggleBookmark({
                  contentType: bm.contentType,
                  contentId: bm.contentId,
                  title: bm.title,
                  subtitle: bm.subtitle,
                  yearNumber: bm.yearNumber,
                });
              }}
            />
          ) : route === 'settings' ? (
            <SettingsView
              profile={profile}
              programs={programs}
              onProfileUpdated={setProfile}
              onSignOut={handleSignOut}
            />
          ) : route.startsWith('admin-') && profile.role === 'admin' ? (
            <AdminConsole
              route={route}
              adminProfile={profile}
              programs={programs}
              academicYears={academicYears}
              subjects={subjects}
              chapters={chapters}
              lessons={lessons}
              resources={resources}
              onRefreshCurriculum={() => loadCurriculum(true)}
              onSeedDemo={handleSeedDemo}
              seeding={seeding}
            />
          ) : (
            <StudentDashboard
              profile={profile}
              academicYears={academicYears}
              subjects={subjects}
              lessons={lessons}
              progress={progress}
              quizAttempts={quizAttempts}
              bookmarks={bookmarks}
              savedReviewers={savedReviewers}
              flashcardSets={flashcardSets}
              isSampleFallback={isSampleFallback}
              onNavigate={handleNavigate}
              onOpenYear={handleOpenYear}
              onOpenSubject={handleOpenSubject}
              onOpenLesson={(les) => void handleOpenLesson(les)}
              onSeedSampleCurriculum={profile.role === 'admin' ? handleSeedDemo : undefined}
              seeding={seeding}
            />
          )}
        </main>
      </div>
    </div>
  );
}
