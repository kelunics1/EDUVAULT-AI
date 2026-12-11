import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  FileCheck,
  Plus,
  Search,
  Shield,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { YEAR_IMAGE_URLS } from '../data/demoCurriculum';
import { uploadResourceFile, validateExternalUrl } from '../lib/apiClient';
import { normalizeSafeHttpUrl } from '../lib/urlSafety';
import {
  adminUpdateUser,
  deleteLearningResource,
  deleteLessonRecord,
  deleteSubjectRecord,
  fetchAdminAnalyticsData,
  makeSafeId,
  upsertAcademicYear,
  upsertChapter,
  upsertLearningResource,
  upsertLesson,
  upsertProgram,
  upsertSubject,
} from '../lib/firestoreService';
import type {
  AcademicYearItem,
  AppRoute,
  ChapterItem,
  LearningResourceItem,
  LessonItem,
  LessonType,
  ProgramItem,
  QuizAttemptItem,
  ResourceType,
  StudentProgressItem,
  SubjectItem,
  UserProfile,
} from '../types/eduVault';

interface AdminConsoleProps {
  route: AppRoute;
  adminProfile: UserProfile;
  programs: ProgramItem[];
  academicYears: AcademicYearItem[];
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  resources: LearningResourceItem[];
  onRefreshCurriculum: () => Promise<void>;
  onSeedDemo: () => Promise<void>;
  seeding: boolean;
}

export function AdminConsole({
  route,
  adminProfile,
  programs,
  academicYears,
  subjects,
  chapters,
  lessons,
  resources,
  onRefreshCurriculum,
  onSeedDemo,
  seeding,
}: AdminConsoleProps) {
  const [analyticsUsers, setAnalyticsUsers] = useState<UserProfile[]>([]);
  const [analyticsProgress, setAnalyticsProgress] = useState<StudentProgressItem[]>([]);
  const [analyticsQuizzes, setAnalyticsQuizzes] = useState<QuizAttemptItem[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Program form
  const [progCode, setProgCode] = useState('BS-CpE');
  const [progName, setProgName] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [editingProgId, setEditingProgId] = useState<string | null>(null);

  // Academic Year edit
  const [editingYear, setEditingYear] = useState<AcademicYearItem | null>(null);

  // Subject form
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subYearNum, setSubYearNum] = useState(1);
  const [subDesc, setSubDesc] = useState('');
  const [subObjectives, setSubObjectives] = useState('');
  const [subStatus, setSubStatus] = useState<'published' | 'draft'>('published');
  // Subject delete confirmation
  const [confirmDeleteSubId, setConfirmDeleteSubId] = useState<string | null>(null);
  const [confirmDeleteLessonId, setConfirmDeleteLessonId] = useState<string | null>(null);
  const [confirmDeleteMatId, setConfirmDeleteMatId] = useState<string | null>(null);

  // Lesson structured editor
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lesSubjectId, setLesSubjectId] = useState(subjects[0]?.subjectId || '');
  const [lesChapterId, setLesChapterId] = useState('');
  const [lesTitle, setLesTitle] = useState('');
  const [lesDesc, setLesDesc] = useState('');
  const [lesType, setLesType] = useState<LessonType>('lecture');
  const [lesObjectives, setLesObjectives] = useState('');
  const [lesContent, setLesContent] = useState('');
  const [lesTerms, setLesTerms] = useState('');
  const [lesExamples, setLesExamples] = useState('');
  const [lesFormulas, setLesFormulas] = useState('');
  const [lesCode, setLesCode] = useState('');
  const [lesExercises, setLesExercises] = useState('');
  const [lesRefs, setLesRefs] = useState('');
  const [lesVideoUrl, setLesVideoUrl] = useState('');
  const [lesStatus, setLesStatus] = useState<'published' | 'draft' | 'pending_review'>('published');
  const [previewLesson, setPreviewLesson] = useState(false);

  // Learning Material upload form
  const [matSubjectId, setMatSubjectId] = useState(subjects[0]?.subjectId || '');
  const [matName, setMatName] = useState('');
  const [matDesc, setMatDesc] = useState('');
  const [matType, setMatType] = useState<ResourceType>('pdf');
  const [matFile, setMatFile] = useState<File | null>(null);
  const [matExternalUrl, setMatExternalUrl] = useState('');
  const [uploadingMat, setUploadingMat] = useState(false);

  // User search & selected profile
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (
      route === 'admin-dashboard' ||
      route === 'admin-analytics' ||
      route === 'admin-users'
    ) {
      setLoadingAnalytics(true);
      fetchAdminAnalyticsData()
        .then((res) => {
          setAnalyticsUsers(res.users);
          setAnalyticsProgress(res.allProgress);
          setAnalyticsQuizzes(res.allQuizAttempts);
        })
        .catch((err) => {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load analytics.');
        })
        .finally(() => setLoadingAnalytics(false));
    }
  }, [route]);

  useEffect(() => {
    if (!lesSubjectId && subjects[0]) {
      setLesSubjectId(subjects[0].subjectId);
    }
    if (!matSubjectId && subjects[0]) {
      setMatSubjectId(subjects[0].subjectId);
    }
  }, [subjects, lesSubjectId, matSubjectId]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
  };

  const fail = (err: unknown, fallback: string) => {
    setFeedback(null);
    setErrorMsg(err instanceof Error ? err.message : fallback);
  };

  // --- Admin Dashboard & Analytics ---
  if (route === 'admin-dashboard' || route === 'admin-analytics') {
    const studentUsers = analyticsUsers.filter((u) => u.role === 'student');
    const publishedLessons = lessons.filter((l) => l.status === 'published');

    const subjectStats = subjects
      .map((s) => {
        const views = analyticsProgress.filter((p) => p.subjectId === s.subjectId).length;
        const completions = analyticsProgress.filter(
          (p) => p.subjectId === s.subjectId && p.completionStatus === 'completed',
        ).length;
        return { subject: s, views, completions };
      })
      .sort((a, b) => b.views - a.views);

    const lessonStats = lessons
      .map((l) => ({
        lesson: l,
        completions: analyticsProgress.filter(
          (p) => p.lessonId === l.lessonId && p.completionStatus === 'completed',
        ).length,
      }))
      .sort((a, b) => b.completions - a.completions);

    const maxViews = Math.max(1, ...subjectStats.map((x) => x.views));

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {route === 'admin-analytics' ? 'Platform Analytics' : 'Administrator Dashboard'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Live statistics computed directly from Firestore curriculum and student records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSeedDemo()}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5" />
            {seeding ? 'Syncing Sample Dataset...' : 'Initialize / Reset Sample BS CpE Data'}
          </button>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Registered Students</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
              {loadingAnalytics ? '…' : studentUsers.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Academic Years</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
              {academicYears.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Subjects</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
              {subjects.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Published Lessons</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
              {publishedLessons.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Learning Resources</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
              {resources.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Quiz Attempts</p>
            <p className="font-mono text-2xl font-semibold text-blue-700 tabular-nums mt-1">
              {loadingAnalytics ? '…' : analyticsQuizzes.length}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Most Viewed Subjects
              </h2>
            </div>
            <div className="space-y-3">
              {subjectStats.slice(0, 6).map(({ subject, views, completions }) => (
                <div key={subject.subjectId}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 truncate">
                      {subject.subjectCode} · {subject.subjectName}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums shrink-0">
                      {views} views · {completions} completed
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${Math.round((views / maxViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Most Completed Lessons & Quiz Performance
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {lessonStats.slice(0, 5).map(({ lesson, completions }) => (
                <div key={lesson.lessonId} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 truncate">{lesson.lessonTitle}</span>
                  <span className="font-mono text-emerald-700 tabular-nums shrink-0">
                    {completions} completions
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span>Average Platform Quiz Score</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {analyticsQuizzes.length > 0
                  ? `${Math.round(
                      analyticsQuizzes.reduce((a, b) => a + b.percentage, 0) /
                        analyticsQuizzes.length,
                    )}%`
                  : 'No attempts yet'}
              </span>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // --- Module 1: Program Management ---
  if (route === 'admin-programs') {
    const handleSaveProgram = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!progName.trim() || !progCode.trim()) {
        setErrorMsg('Program code and program name are required.');
        return;
      }
      const isNew = !editingProgId;
      const item: ProgramItem = {
        programId: editingProgId || makeSafeId('prog'),
        programCode: progCode.trim(),
        programName: progName.trim(),
        programDescription: progDesc.trim(),
        status: 'active',
      };
      try {
        await upsertProgram(item, isNew);
        await onRefreshCurriculum();
        setEditingProgId(null);
        setProgName('');
        setProgDesc('');
        notify('Academic program saved.');
      } catch (err) {
        fail(err, 'Unable to save academic program.');
      }
    };

    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Manage Academic Programs</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveProgram} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {editingProgId ? 'Edit Program' : 'Add Academic Program'}
            </h2>
            <input
              type="text"
              value={progCode}
              onChange={(e) => setProgCode(e.target.value)}
              placeholder="Program Code (e.g., BS-CpE)"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              type="text"
              value={progName}
              onChange={(e) => setProgName(e.target.value)}
              placeholder="Program Name"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <textarea
              rows={4}
              value={progDesc}
              onChange={(e) => setProgDesc(e.target.value)}
              placeholder="Program description..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingProgId ? 'Update Program' : 'Create Program'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {programs.map((p) => (
              <div key={p.programId} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-blue-700">
                    {p.programCode} · {p.status.toUpperCase()}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900">{p.programName}</h3>
                  <p className="text-xs text-slate-600 mt-1">{p.programDescription}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProgId(p.programId);
                      setProgCode(p.programCode);
                      setProgName(p.programName);
                      setProgDesc(p.programDescription);
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await upsertProgram(
                          { ...p, status: p.status === 'active' ? 'inactive' : 'active' },
                          false,
                        );
                        await onRefreshCurriculum();
                        notify('Program status updated.');
                      } catch (err) {
                        fail(err, 'Unable to update program status.');
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    {p.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Module 2: Academic Year Management ---
  if (route === 'admin-years') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Manage Academic Years</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {academicYears.map((yr) => (
            <div key={yr.yearId} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              {editingYear?.yearId === yr.yearId ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editingYear.yearTitle}
                    onChange={(e) => setEditingYear({ ...editingYear, yearTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={editingYear.subtitle}
                    onChange={(e) => setEditingYear({ ...editingYear, subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <textarea
                    rows={3}
                    value={editingYear.description}
                    onChange={(e) => setEditingYear({ ...editingYear, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await upsertAcademicYear(editingYear, false);
                          await onRefreshCurriculum();
                          setEditingYear(null);
                          notify('Academic year updated.');
                        } catch (err) {
                          fail(err, 'Unable to update academic year.');
                        }
                      }}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingYear(null)}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-100 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-blue-700">
                      Year {yr.yearNumber} · Order {yr.displayOrder}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingYear(yr)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-600"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    {yr.yearTitle}
                  </h2>
                  <p className="text-xs font-medium text-slate-700">{yr.subtitle}</p>
                  <p className="text-xs text-slate-600">{yr.description}</p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- Module 3: Subject Management ---
  if (route === 'admin-subjects') {
    const handleSaveSubject = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!subCode.trim() || !subName.trim()) {
        setErrorMsg('Subject code and subject name are required.');
        return;
      }
      const isNew = !editingSubjectId;
      const targetYear = academicYears.find((y) => y.yearNumber === subYearNum);
      const item: SubjectItem = {
        subjectId: editingSubjectId || makeSafeId('sub'),
        programId: programs[0]?.programId || 'prog_bscpe',
        yearId: targetYear?.yearId || `year_${subYearNum}`,
        yearNumber: subYearNum,
        subjectCode: subCode.trim(),
        subjectName: subName.trim(),
        description: subDesc.trim(),
        objectives: subObjectives
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: YEAR_IMAGE_URLS[subYearNum],
        isSampleDemo: false,
        status: subStatus,
        displayOrder: subjects.length + 1,
      };
      try {
        await upsertSubject(item, isNew);
        await onRefreshCurriculum();
        setEditingSubjectId(null);
        setSubCode('');
        setSubName('');
        setSubDesc('');
        setSubObjectives('');
        notify(isNew ? 'Subject added and published.' : 'Subject updated.');
      } catch (err) {
        fail(err, 'Unable to save subject.');
      }
    };

    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Manage Subjects</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveSubject} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {editingSubjectId ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={subCode}
                onChange={(e) => setSubCode(e.target.value)}
                placeholder="Code (e.g., CPE 305)"
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <select
                value={subYearNum}
                onChange={(e) => setSubYearNum(Number(e.target.value))}
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
            </div>
            <input
              type="text"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="Subject Name"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <textarea
              rows={3}
              value={subDesc}
              onChange={(e) => setSubDesc(e.target.value)}
              placeholder="Subject description..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <textarea
              rows={3}
              value={subObjectives}
              onChange={(e) => setSubObjectives(e.target.value)}
              placeholder="Learning objectives (one per line)..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <select
              value={subStatus}
              onChange={(e) => setSubStatus(e.target.value as 'published' | 'draft')}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="published">Published (Visible to Students)</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-3.5 h-3.5" />
                {editingSubjectId ? 'Save Subject' : 'Create Subject'}
              </button>
              {editingSubjectId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSubjectId(null);
                    setSubCode('');
                    setSubName('');
                    setSubDesc('');
                    setSubObjectives('');
                  }}
                  className="px-3 py-2 text-xs bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {subjects.map((sub) => (
              <div key={sub.subjectId} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-slate-500">
                    {sub.subjectCode} · Year {sub.yearNumber} · {sub.status.toUpperCase()}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{sub.subjectName}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSubjectId(sub.subjectId);
                      setSubCode(sub.subjectCode);
                      setSubName(sub.subjectName);
                      setSubYearNum(sub.yearNumber);
                      setSubDesc(sub.description);
                      setSubObjectives(sub.objectives.join('\n'));
                      setSubStatus(sub.status);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await upsertSubject(
                          { ...sub, status: sub.status === 'published' ? 'draft' : 'published' },
                          false,
                        );
                        await onRefreshCurriculum();
                        notify(`Updated visibility for ${sub.subjectCode}.`);
                      } catch (err) {
                        fail(err, 'Unable to update subject status.');
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    {sub.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  {confirmDeleteSubId === sub.subjectId ? (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteSubjectRecord(sub.subjectId);
                          await onRefreshCurriculum();
                          setConfirmDeleteSubId(null);
                          notify('Subject deleted.');
                        } catch (err) {
                          fail(err, 'Unable to delete subject.');
                        }
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSubId(sub.subjectId)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Module 4: Lesson Management ---
  if (route === 'admin-lessons') {
    const subjectChapters = chapters.filter((c) => c.subjectId === lesSubjectId);

    const handleSaveLesson = async (e: React.FormEvent) => {
      e.preventDefault();
      const targetSub = subjects.find((s) => s.subjectId === lesSubjectId);
      if (!targetSub || !lesTitle.trim() || !lesContent.trim()) {
        setErrorMsg('Subject, lesson title, and lesson content are required.');
        return;
      }

      const rawVideo = lesVideoUrl.trim();
      let cleanVideoUrl = '';
      if (rawVideo) {
        const normalized = normalizeSafeHttpUrl(rawVideo);
        if (!normalized) {
          setErrorMsg('Video URL must be a valid https:// or http:// URL.');
          return;
        }
        cleanVideoUrl = normalized;
      }

      try {
        let chapterId = lesChapterId || subjectChapters[0]?.chapterId || '';
        if (!chapterId) {
          chapterId = `chap_${targetSub.subjectId}`;
          await upsertChapter(
            {
              chapterId,
              subjectId: targetSub.subjectId,
              chapterTitle: `Module 1: ${targetSub.subjectName}`,
              chapterDescription: `Core lessons for ${targetSub.subjectName}.`,
              displayOrder: 1,
              status: 'published',
            },
            true,
          );
        }

        const isNew = !editingLessonId;
        const item: LessonItem = {
          lessonId: editingLessonId || makeSafeId('les'),
          subjectId: targetSub.subjectId,
          chapterId,
          yearNumber: targetSub.yearNumber,
          lessonType: lesType,
          lessonTitle: lesTitle.trim(),
          lessonDescription: lesDesc.trim() || lesTitle.trim(),
          learningObjectives: lesObjectives
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          lessonContent: lesContent.trim(),
          importantTerms: lesTerms
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          examples: lesExamples.trim(),
          codeSnippet: lesCode.trim(),
          formulas: lesFormulas.trim(),
          practiceExercises: lesExercises
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          references: lesRefs
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          videoUrl: cleanVideoUrl,
          displayOrder: lessons.filter((l) => l.subjectId === targetSub.subjectId).length + 1,
          isSampleDemo: false,
          status: lesStatus,
        };

        await upsertLesson(item, isNew);
        await onRefreshCurriculum();
        setEditingLessonId(null);
        setLesTitle('');
        setLesDesc('');
        setLesObjectives('');
        setLesContent('');
        setLesTerms('');
        setLesExamples('');
        setLesCode('');
        setLesFormulas('');
        setLesExercises('');
        setLesRefs('');
        setLesVideoUrl('');
        notify(isNew ? 'Lesson created.' : 'Lesson updated.');
      } catch (err) {
        fail(err, 'Unable to save lesson.');
      }
    };

    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Manage Lessons</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form onSubmit={handleSaveLesson} className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {editingLessonId ? 'Edit Lesson' : 'Structured Lesson Editor'}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewLesson((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600"
              >
                <Eye className="w-3.5 h-3.5" />
                {previewLesson ? 'Close Preview' : 'Preview'}
              </button>
            </div>

            {previewLesson ? (
              <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <h3 className="font-display text-lg font-bold text-slate-900">{lesTitle || 'Untitled Lesson'}</h3>
                <p className="text-xs text-slate-600">{lesDesc}</p>
                <pre className="whitespace-pre-wrap text-sm font-sans text-slate-800">{lesContent}</pre>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={lesSubjectId}
                    onChange={(e) => {
                      setLesSubjectId(e.target.value);
                      setLesChapterId('');
                    }}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.subjectId} value={s.subjectId}>
                        Y{s.yearNumber} · {s.subjectCode} {s.subjectName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={lesType}
                    onChange={(e) => setLesType(e.target.value as LessonType)}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="lecture">Lecture</option>
                    <option value="lab">Lab</option>
                    <option value="problem_set">Problem Set</option>
                    <option value="reading">Reading</option>
                  </select>
                  <select
                    value={lesStatus}
                    onChange={(e) =>
                      setLesStatus(e.target.value as 'published' | 'draft' | 'pending_review')
                    }
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                {subjectChapters.length > 0 && (
                  <select
                    value={lesChapterId || subjectChapters[0]?.chapterId || ''}
                    onChange={(e) => setLesChapterId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {subjectChapters.map((ch) => (
                      <option key={ch.chapterId} value={ch.chapterId}>
                        Chapter: {ch.chapterTitle}
                      </option>
                    ))}
                  </select>
                )}

                <input
                  type="text"
                  value={lesTitle}
                  onChange={(e) => setLesTitle(e.target.value)}
                  placeholder="Lesson Title"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  value={lesDesc}
                  onChange={(e) => setLesDesc(e.target.value)}
                  placeholder="Short Lesson Description"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={2}
                  value={lesObjectives}
                  onChange={(e) => setLesObjectives(e.target.value)}
                  placeholder="Learning Objectives (one per line)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={6}
                  value={lesContent}
                  onChange={(e) => setLesContent(e.target.value)}
                  placeholder="Lesson Content (Markdown headings ###, lists -, bold **, code `...`)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={lesTerms}
                    onChange={(e) => setLesTerms(e.target.value)}
                    placeholder="Important Terms (comma-separated)"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={lesFormulas}
                    onChange={(e) => setLesFormulas(e.target.value)}
                    placeholder="Key Formulas (optional)"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <textarea
                  rows={2}
                  value={lesExamples}
                  onChange={(e) => setLesExamples(e.target.value)}
                  placeholder="Worked Examples..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={2}
                  value={lesCode}
                  onChange={(e) => setLesCode(e.target.value)}
                  placeholder="Programming Code Snippet (optional)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono"
                />
                <textarea
                  rows={2}
                  value={lesExercises}
                  onChange={(e) => setLesExercises(e.target.value)}
                  placeholder="Practice Exercises (one per line)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={lesRefs}
                    onChange={(e) => setLesRefs(e.target.value)}
                    placeholder="References (optional)"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={lesVideoUrl}
                    onChange={(e) => setLesVideoUrl(e.target.value)}
                    placeholder="Video URL (optional)"
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    {editingLessonId ? 'Save Lesson Updates' : 'Create Lesson'}
                  </button>
                  {editingLessonId && (
                    <button
                      type="button"
                      onClick={() => setEditingLessonId(null)}
                      className="px-3 py-2 text-xs bg-slate-100 rounded-lg"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </>
            )}
          </form>

          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-2 max-h-[760px] overflow-y-auto">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-2">
              All Lessons ({lessons.length})
            </h2>
            {lessons.map((l) => (
              <div key={l.lessonId} className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-slate-500">
                    Y{l.yearNumber} · {l.status.toUpperCase()}
                  </p>
                  <p className="text-xs font-semibold text-slate-900 truncate">{l.lessonTitle}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLessonId(l.lessonId);
                      setLesSubjectId(l.subjectId);
                      setLesChapterId(l.chapterId);
                      setLesTitle(l.lessonTitle);
                      setLesDesc(l.lessonDescription);
                      setLesType(l.lessonType);
                      setLesObjectives(l.learningObjectives.join('\n'));
                      setLesContent(l.lessonContent);
                      setLesTerms(l.importantTerms.join(', '));
                      setLesExamples(l.examples);
                      setLesFormulas(l.formulas || '');
                      setLesCode(l.codeSnippet || '');
                      setLesExercises(l.practiceExercises.join('\n'));
                      setLesRefs(l.references.join('\n'));
                      setLesVideoUrl(l.videoUrl || '');
                      setLesStatus(l.status);
                    }}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await upsertLesson(
                          { ...l, status: l.status === 'published' ? 'draft' : 'published' },
                          false,
                        );
                        await onRefreshCurriculum();
                        notify(`Updated lesson visibility for "${l.lessonTitle}".`);
                      } catch (err) {
                        fail(err, 'Unable to update lesson status.');
                      }
                    }}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 rounded"
                  >
                    {l.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  {confirmDeleteLessonId === l.lessonId ? (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteLessonRecord(l.lessonId);
                          await onRefreshCurriculum();
                          setConfirmDeleteLessonId(null);
                          notify('Lesson deleted.');
                        } catch (err) {
                          fail(err, 'Unable to delete lesson.');
                        }
                      }}
                      className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 rounded"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteLessonId(l.lessonId)}
                      className="p-1 text-slate-400 hover:text-red-600"
                      title="Delete lesson"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Module 5: Learning Material Management ---
  if (route === 'admin-materials') {
    const handleUploadMaterial = async (e: React.FormEvent) => {
      e.preventDefault();
      const targetSub = subjects.find((s) => s.subjectId === matSubjectId);
      if (!targetSub || !matName.trim()) {
        setErrorMsg('Subject and resource name are required.');
        return;
      }

      setUploadingMat(true);
      setErrorMsg(null);
      try {
        let finalUrl = '';
        let fileName = '';
        let mimeType = '';
        let fileSize = 0;
        let finalType = matType;

        if (matFile) {
          const uploaded = await uploadResourceFile(matFile);
          if (!uploaded.verified) {
            throw new Error('Server upload verification failed.');
          }
          finalUrl = uploaded.fileUrl;
          fileName = uploaded.fileName;
          mimeType = uploaded.mimeType;
          fileSize = uploaded.fileSize;
          finalType = uploaded.resourceType;
        } else if (matExternalUrl.trim()) {
          const check = await validateExternalUrl(matExternalUrl.trim());
          finalUrl = check.normalizedUrl;
          finalType = matType === 'video' ? 'video' : 'link';
        } else {
          throw new Error('Attach a file (PDF/DOCX/PPTX/TXT/PNG/JPG/MP4) or enter an external URL.');
        }

        const item: LearningResourceItem = {
          resourceId: makeSafeId('res'),
          subjectId: targetSub.subjectId,
          yearNumber: targetSub.yearNumber,
          resourceName: matName.trim(),
          resourceDescription: matDesc.trim() || `Learning material for ${targetSub.subjectName}.`,
          resourceType: finalType,
          fileUrl: finalUrl,
          fileName,
          mimeType,
          fileSize,
          uploadedBy: adminProfile.uid,
          uploadedByName: adminProfile.fullName,
          approvalStatus: 'approved',
          isSampleDemo: false,
        };

        await upsertLearningResource(item, true);
        await onRefreshCurriculum();
        setMatName('');
        setMatDesc('');
        setMatFile(null);
        setMatExternalUrl('');
        notify('Learning material uploaded and published.');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setUploadingMat(false);
      }
    };

    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Manage Learning Materials</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleUploadMaterial} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Upload Official Material
            </h2>
            <select
              value={matSubjectId}
              onChange={(e) => setMatSubjectId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              {subjects.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>
                  Y{s.yearNumber} · {s.subjectCode} {s.subjectName}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={matName}
              onChange={(e) => setMatName(e.target.value)}
              placeholder="Resource Title"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <textarea
              rows={2}
              value={matDesc}
              onChange={(e) => setMatDesc(e.target.value)}
              placeholder="Resource description..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <select
              value={matType}
              onChange={(e) => setMatType(e.target.value as ResourceType)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="pdf">PDF Document</option>
              <option value="docx">DOCX Document</option>
              <option value="pptx">PPTX Presentation</option>
              <option value="txt">TXT Notes</option>
              <option value="image">Diagram / Image (PNG/JPG)</option>
              <option value="video">Video (MP4 or External Link)</option>
              <option value="link">External Resource Link</option>
            </select>

            <div className="space-y-2">
              <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-slate-300 rounded-lg cursor-pointer text-xs text-slate-600">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>{matFile ? `${matFile.name} (${(matFile.size / 1024).toFixed(1)} KB)` : 'Select File (max 25 MB)'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.jpeg,.mp4"
                  className="hidden"
                  onChange={(e) => {
                    const nextFile = e.target.files?.[0] || null;
                    setMatFile(nextFile);
                    if (nextFile) setMatExternalUrl('');
                  }}
                />
              </label>
              {matFile && (
                <button
                  type="button"
                  onClick={() => setMatFile(null)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 underline"
                >
                  Clear selected file
                </button>
              )}
            </div>

            <input
              type="url"
              value={matExternalUrl}
              onChange={(e) => {
                setMatExternalUrl(e.target.value);
                if (e.target.value.trim()) setMatFile(null);
              }}
              placeholder="Or enter external https:// link..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />

            <button
              type="submit"
              disabled={uploadingMat}
              className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {uploadingMat ? 'Verifying & Publishing...' : 'Upload & Publish Material'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {resources.map((r) => (
              <div key={r.resourceId} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-slate-500 uppercase">
                    {r.resourceType} · Year {r.yearNumber} · {r.approvalStatus}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{r.resourceName}</p>
                </div>
                {confirmDeleteMatId === r.resourceId ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteLearningResource(r.resourceId);
                        await onRefreshCurriculum();
                        setConfirmDeleteMatId(null);
                        notify('Learning resource deleted.');
                      } catch (err) {
                        fail(err, 'Unable to delete learning resource.');
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg shrink-0"
                  >
                    Confirm Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteMatId(r.resourceId)}
                    className="p-2 text-slate-400 hover:text-red-600"
                    title="Delete learning material"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Module 6: User Management ---
  if (route === 'admin-users') {
    const filteredUsers = analyticsUsers.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      return !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">Manage Users</h1>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name or email..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Year</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="text-left hover:text-blue-600"
                      >
                        <p className="font-semibold text-slate-900">{u.fullName}</p>
                        <p className="text-slate-500">{u.email}</p>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">Year {u.selectedYear}</td>
                    <td className="py-3 px-4 capitalize font-medium">{u.role}</td>
                    <td className="py-3 px-4 capitalize">{u.accountStatus}</td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {u.uid === adminProfile.uid ? (
                        <span className="text-[11px] font-mono text-slate-400">Current Admin</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const nextStatus = u.accountStatus === 'active' ? 'suspended' : 'active';
                                await adminUpdateUser(u.uid, adminProfile.uid, { accountStatus: nextStatus });
                                setAnalyticsUsers((prev) =>
                                  prev.map((x) => (x.uid === u.uid ? { ...x, accountStatus: nextStatus } : x)),
                                );
                                notify(`Updated status for ${u.fullName}.`);
                              } catch (err) {
                                fail(err, 'Unable to update user status.');
                              }
                            }}
                            className="px-2.5 py-1 bg-slate-100 rounded hover:bg-slate-200"
                          >
                            {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const nextRole = u.role === 'admin' ? 'student' : 'admin';
                                await adminUpdateUser(u.uid, adminProfile.uid, {
                                  role: nextRole,
                                  email: u.email,
                                });
                                setAnalyticsUsers((prev) =>
                                  prev.map((x) => (x.uid === u.uid ? { ...x, role: nextRole } : x)),
                                );
                                notify(`Updated role for ${u.fullName} to ${nextRole}.`);
                              } catch (err) {
                                fail(err, 'Unable to update user role.');
                              }
                            }}
                            className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                          >
                            {u.role === 'admin' ? 'Set Student' : 'Grant Admin'}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-blue-600" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                User Activity Profile
              </h2>
            </div>
            {!selectedUser ? (
              <p className="text-xs text-slate-500">Select a user row to view their activity.</p>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{selectedUser.fullName}</p>
                  <p className="text-slate-500">{selectedUser.email}</p>
                </div>
                <p className="text-slate-600">
                  {selectedUser.academicProgram} · Year {selectedUser.selectedYear}
                </p>
                <div className="pt-3 border-t border-slate-100 space-y-1 font-mono tabular-nums">
                  <p>
                    Lessons Completed:{' '}
                    {
                      analyticsProgress.filter(
                        (p) => p.studentId === selectedUser.uid && p.completionStatus === 'completed',
                      ).length
                    }
                  </p>
                  <p>
                    Quizzes Submitted:{' '}
                    {analyticsQuizzes.filter((q) => q.studentId === selectedUser.uid).length}
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // --- Module 7: Content Review ---
  if (route === 'admin-review') {
    const pendingLessons = lessons.filter((l) => l.status !== 'published');
    const pendingResources = resources.filter((r) => r.approvalStatus !== 'approved');

    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Content Review Queue</h1>
        {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Draft & Pending Lessons ({pendingLessons.length})
              </h2>
            </div>
            {pendingLessons.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">All lessons are currently published.</p>
            ) : (
              pendingLessons.map((l) => (
                <div key={l.lessonId} className="p-4 rounded-lg border border-slate-200 space-y-2">
                  <p className="text-xs font-mono text-amber-700">
                    Year {l.yearNumber} · {l.status.toUpperCase()}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900">{l.lessonTitle}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{l.lessonDescription}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await upsertLesson({ ...l, status: 'published' }, false);
                          await onRefreshCurriculum();
                          notify(`Published "${l.lessonTitle}".`);
                        } catch (err) {
                          fail(err, 'Unable to approve lesson.');
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Submitted Materials ({pendingResources.length})
            </h2>
            {pendingResources.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No materials awaiting review.</p>
            ) : (
              pendingResources.map((r) => (
                <div key={r.resourceId} className="p-4 rounded-lg border border-slate-200 space-y-2">
                  <p className="text-xs font-mono text-amber-700 uppercase">
                    {r.resourceType} · {r.approvalStatus}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900">{r.resourceName}</h3>
                  <p className="text-xs text-slate-600">{r.resourceDescription}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await upsertLearningResource({ ...r, approvalStatus: 'approved' }, false);
                          await onRefreshCurriculum();
                          notify(`Approved "${r.resourceName}".`);
                        } catch (err) {
                          fail(err, 'Unable to approve material.');
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await upsertLearningResource({ ...r, approvalStatus: 'rejected' }, false);
                          await onRefreshCurriculum();
                          notify(`Rejected "${r.resourceName}".`);
                        } catch (err) {
                          fail(err, 'Unable to reject material.');
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 rounded-lg"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Admin System Settings ---
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900">System Settings</h1>
      {feedback && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}
      {errorMsg && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Curriculum & Demonstration Governance
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          All initial BS Computer Engineering subjects and lessons are labeled as sample demonstration material. Use the curriculum management tabs to replace, customize, or expand subjects across all four years.
        </p>
        <button
          type="button"
          onClick={() => void onSeedDemo()}
          disabled={seeding}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50"
        >
          <Database className="w-3.5 h-3.5" />
          {seeding ? 'Initializing Sample Curriculum...' : 'Initialize / Restore Sample BS CpE Curriculum'}
        </button>
      </div>
    </div>
  );
}
