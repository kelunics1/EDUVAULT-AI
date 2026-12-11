import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { YEAR_IMAGE_URLS } from '../data/demoCurriculum';
import type {
  AcademicYearItem,
  AppRoute,
  BookmarkItem,
  FlashcardSetItem,
  LessonItem,
  QuizAttemptItem,
  SavedReviewerItem,
  StudentProgressItem,
  SubjectItem,
  UserProfile,
} from '../types/eduVault';
import { SafeImage } from './SafeImage';

interface StudentDashboardProps {
  profile: UserProfile;
  academicYears: AcademicYearItem[];
  subjects: SubjectItem[];
  lessons: LessonItem[];
  progress: StudentProgressItem[];
  quizAttempts: QuizAttemptItem[];
  bookmarks: BookmarkItem[];
  savedReviewers: SavedReviewerItem[];
  flashcardSets: FlashcardSetItem[];
  isSampleFallback: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenYear: (yearNumber: number) => void;
  onOpenSubject: (subjectId: string) => void;
  onOpenLesson: (lesson: LessonItem) => void;
  onSeedSampleCurriculum?: () => Promise<void>;
  seeding?: boolean;
}

export function StudentDashboard({
  profile,
  academicYears,
  subjects,
  lessons,
  progress,
  quizAttempts,
  bookmarks,
  savedReviewers,
  flashcardSets,
  isSampleFallback,
  onNavigate,
  onOpenYear,
  onOpenSubject,
  onOpenLesson,
  onSeedSampleCurriculum,
  seeding,
}: StudentDashboardProps) {
  const completedLessons = progress.filter((p) => p.completionStatus === 'completed');
  const inProgressLessons = progress.filter((p) => p.completionStatus === 'in_progress');
  const totalLessonsCount = lessons.length;
  const overallPct =
    totalLessonsCount > 0 ? Math.round((completedLessons.length / totalLessonsCount) * 100) : 0;

  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.percentage, 0) / quizAttempts.length)
      : 0;

  const continueLearningItems = [...inProgressLessons]
    .slice(0, 4)
    .map((prog) => ({
      prog,
      lesson: lessons.find((l) => l.lessonId === prog.lessonId),
      subject: subjects.find((s) => s.subjectId === prog.subjectId),
    }))
    .filter((x) => Boolean(x.lesson));

  // Personalized recommendations based on selected year, incomplete materials, and bookmarks
  const completedIds = new Set(completedLessons.map((c) => c.lessonId));
  const bookmarkedSubjectIds = new Set(
    bookmarks.filter((b) => b.contentType === 'subject').map((b) => b.contentId),
  );

  const recommendedLessons = [...lessons]
    .filter((l) => !completedIds.has(l.lessonId))
    .sort((a, b) => {
      const aScore =
        (a.yearNumber === profile.selectedYear ? 3 : 0) +
        (bookmarkedSubjectIds.has(a.subjectId) ? 2 : 0) +
        (inProgressLessons.some((p) => p.lessonId === a.lessonId) ? 1 : 0);
      const bScore =
        (b.yearNumber === profile.selectedYear ? 3 : 0) +
        (bookmarkedSubjectIds.has(b.subjectId) ? 2 : 0) +
        (inProgressLessons.some((p) => p.lessonId === b.lessonId) ? 1 : 0);
      return bScore - aScore || a.yearNumber - b.yearNumber;
    })
    .slice(0, 4);

  // Per-year progress
  const yearProgressList = [1, 2, 3, 4].map((yr) => {
    const yrLessons = lessons.filter((l) => l.yearNumber === yr);
    const yrCompleted = yrLessons.filter((l) => completedIds.has(l.lessonId)).length;
    const pct = yrLessons.length > 0 ? Math.round((yrCompleted / yrLessons.length) * 100) : 0;
    return {
      yearNumber: yr,
      total: yrLessons.length,
      completed: yrCompleted,
      pct,
    };
  });

  // Top subjects progress
  const subjectProgressList = subjects.slice(0, 6).map((sub) => {
    const subLessons = lessons.filter((l) => l.subjectId === sub.subjectId);
    const subCompleted = subLessons.filter((l) => completedIds.has(l.lessonId)).length;
    const pct = subLessons.length > 0 ? Math.round((subCompleted / subLessons.length) * 100) : 0;
    return {
      subject: sub,
      completed: subCompleted,
      total: subLessons.length,
      pct,
    };
  });

  // Recent Activity feed from real stored records
  const activityFeed = [
    ...progress.slice(0, 3).map((p) => ({
      id: `prog-${p.progressId}`,
      label:
        p.completionStatus === 'completed'
          ? `Completed lesson: ${p.lessonTitle}`
          : `Studied lesson: ${p.lessonTitle}`,
      meta: `${p.subjectName} · Year ${p.yearNumber}`,
      kind: 'Lesson',
    })),
    ...quizAttempts.slice(0, 3).map((q) => ({
      id: `quiz-${q.attemptId}`,
      label: `Quiz: ${q.topicTitle} (${q.score}/${q.totalQuestions})`,
      meta: `${q.difficulty} · ${Math.round(q.percentage)}% score`,
      kind: 'Quiz',
    })),
    ...savedReviewers.slice(0, 2).map((r) => ({
      id: `rev-${r.reviewerId}`,
      label: `Saved reviewer: ${r.title}`,
      meta: `${r.reviewerType} · ${r.difficulty}`,
      kind: 'Reviewer',
    })),
    ...flashcardSets.slice(0, 2).map((f) => ({
      id: `fc-${f.flashcardSetId}`,
      label: `Flashcards: ${f.title}`,
      meta: `${f.cards.length} cards · ${f.knownCount} known`,
      kind: 'Flashcards',
    })),
  ].slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Welcome Blueprint Header */}
      <section className="blueprint-grid rounded-xl p-6 lg:p-8 text-white border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-mono text-blue-300 mb-2">
              {profile.academicProgram} · Year {profile.selectedYear} Focus · All 4 Years Open
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Welcome back, {profile.fullName}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Your selected academic year personalizes lesson recommendations below, while every subject from 1st Year through 4th Year remains open for exploration.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('course-library')}
              className="px-4 py-2.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              Browse Course Library
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-tutor')}
              className="px-4 py-2.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap"
            >
              Open AI Tutor
            </button>
          </div>
        </div>

        {isSampleFallback && profile.role === 'admin' && onSeedSampleCurriculum && (
          <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-amber-200">
              Sample BS CpE curriculum is currently previewed locally. Publish the demonstration dataset to Firestore so students can browse live database records.
            </p>
            <button
              type="button"
              onClick={onSeedSampleCurriculum}
              disabled={seeding}
              className="px-4 py-2 text-xs font-semibold bg-white text-slate-900 rounded-lg hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {seeding ? 'Publishing Dataset...' : 'Publish Sample Curriculum to Firestore'}
            </button>
          </div>
        )}
      </section>

      {/* 6 Real Student KPI Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Available Subjects</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {subjects.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Completed Lessons</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {completedLessons.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>In Progress</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {inProgressLessons.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Saved Bookmarks</span>
            <Bookmark className="w-4 h-4 text-blue-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {bookmarks.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Average Quiz Score</span>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {quizAttempts.length > 0 ? `${avgQuizScore}%` : '—'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Learning Progress</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {overallPct}%
          </p>
        </div>
      </section>

      {/* B. Explore Academic Years (All 4 Years Open) */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Explore Academic Years
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              All four years are open to every student regardless of selected year level.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore-years')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            View All Years
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {academicYears.map((yr) => {
            const yrSubCount = subjects.filter((s) => s.yearNumber === yr.yearNumber).length;
            const isSelected = yr.yearNumber === profile.selectedYear;
            return (
              <button
                key={yr.yearId}
                type="button"
                onClick={() => onOpenYear(yr.yearNumber)}
                className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-blue-400 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
                  <SafeImage
                    src={yr.imageUrl || YEAR_IMAGE_URLS[yr.yearNumber]}
                    alt={yr.yearTitle}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    fallbackLabel={yr.yearTitle}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
                      <span className="font-mono font-medium text-blue-700">Year {yr.yearNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{yrSubCount} subjects</span>
                      {isSelected && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">Your Year</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {yr.yearTitle}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {yr.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                    <span>Open Subjects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* A. Continue Learning & C. AI Recommended Lessons */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Continue Learning */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Continue Learning
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('my-learning')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              My Learning
            </button>
          </div>

          {continueLearningItems.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg">
              <p className="text-sm text-slate-600 mb-3">
                You have not started any lessons yet. Open any subject to begin studying.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('course-library')}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Explore Course Library
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {continueLearningItems.map(({ prog, lesson, subject }) =>
                lesson ? (
                  <div
                    key={prog.progressId}
                    className="p-4 rounded-lg border border-slate-200 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">
                        {subject?.subjectName || prog.subjectName} · Year {prog.yearNumber}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                        {lesson.lessonTitle}
                      </h3>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${prog.progressPercentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          {prog.progressPercentage}%
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shrink-0 whitespace-nowrap"
                    >
                      Continue
                    </button>
                  </div>
                ) : null,
              )}
            </div>
          )}
        </div>

        {/* Recommended Lessons */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Recommended Lessons
              </h2>
            </div>
            <span className="text-xs font-medium text-indigo-700">
              AI-Personalized for Year {profile.selectedYear}
            </span>
          </div>

          <div className="space-y-3">
            {recommendedLessons.map((les) => {
              const sub = subjects.find((s) => s.subjectId === les.subjectId);
              return (
                <div
                  key={les.lessonId}
                  className="p-4 rounded-lg border border-slate-200 flex items-center justify-between gap-4 hover:border-indigo-300 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 truncate">
                      {sub?.subjectCode || 'CpE'} · {sub?.subjectName || 'Subject'} · Year {les.yearNumber}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {les.lessonTitle}
                    </h3>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{les.lessonDescription}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(les)}
                    className="px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 shrink-0 whitespace-nowrap"
                  >
                    Open Lesson
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. Recent Activity & E. Learning Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
            Recent Activity
          </h2>
          {activityFeed.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              Activity appears here as you open lessons, complete quizzes, save reviewers, and review flashcards.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {activityFeed.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.label}</p>
                    <span className="text-xs font-mono text-slate-500 shrink-0">{item.kind}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{item.meta}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Learning Progress Overview
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('progress-tracker')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Full Progress Report
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Academic Year Progress */}
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                Progress by Academic Year
              </h3>
              <div className="space-y-3">
                {yearProgressList.map((yp) => (
                  <div key={yp.yearNumber}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-700 font-medium">Year {yp.yearNumber}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {yp.completed}/{yp.total} ({yp.pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${yp.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject Progress */}
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                Subject Completion Snapshot
              </h3>
              <div className="space-y-3">
                {subjectProgressList.map(({ subject, completed, total, pct }) => (
                  <div key={subject.subjectId}>
                    <div className="flex items-center justify-between text-xs mb-1 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSubject(subject.subjectId)}
                        className="text-slate-700 font-medium hover:text-blue-600 truncate text-left"
                      >
                        {subject.subjectCode} · {subject.subjectName}
                      </button>
                      <span className="font-mono text-slate-600 tabular-nums shrink-0">
                        {completed}/{total}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
