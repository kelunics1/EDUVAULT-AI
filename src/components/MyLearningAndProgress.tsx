import { useMemo, useState } from 'react';
import { Award, Calendar, CheckCircle2, Clock } from 'lucide-react';
import type {
  ChapterItem,
  FlashcardSetItem,
  LessonItem,
  QuizAttemptItem,
  SavedReviewerItem,
  StudentProgressItem,
  SubjectItem,
} from '../types/eduVault';

interface MyLearningAndProgressProps {
  mode: 'my-learning' | 'progress-tracker';
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  progress: StudentProgressItem[];
  quizAttempts: QuizAttemptItem[];
  savedReviewers: SavedReviewerItem[];
  flashcardSets: FlashcardSetItem[];
  onOpenLesson: (lesson: LessonItem) => void;
}

function toIsoDate(ts: unknown): string | null {
  if (!ts) return null;
  if (typeof ts === 'string' && ts.length >= 10) return ts.slice(0, 10);
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return null;
}

export function MyLearningAndProgress({
  mode,
  subjects,
  chapters,
  lessons,
  progress,
  quizAttempts,
  savedReviewers,
  flashcardSets,
  onOpenLesson,
}: MyLearningAndProgressProps) {
  const [groupBy, setGroupBy] = useState<'year' | 'subject' | 'chapter' | 'lesson'>('subject');

  const completedMap = useMemo(() => {
    const map = new Map<string, StudentProgressItem>();
    for (const p of progress) {
      map.set(p.lessonId, p);
    }
    return map;
  }, [progress]);

  const completedCount = progress.filter((p) => p.completionStatus === 'completed').length;
  const inProgressCount = progress.filter((p) => p.completionStatus === 'in_progress').length;
  const incompleteCount = Math.max(0, lessons.length - completedCount);

  const avgQuiz =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.percentage, 0) / quizAttempts.length)
      : 0;

  const totalFlashcardsReviewed = flashcardSets.reduce((acc, s) => acc + (s.reviewedTotal || 0), 0);
  const totalFlashcardsKnown = flashcardSets.reduce((acc, s) => acc + (s.knownCount || 0), 0);

  const exploredSubjectCount = new Set(progress.map((p) => p.subjectId)).size;

  // Real calculated achievements
  const achievements = [
    {
      id: 'first_lesson',
      title: 'First Lesson Completed',
      target: '1 lesson completed',
      unlocked: completedCount >= 1,
      current: `${completedCount}/1`,
    },
    {
      id: 'first_quiz',
      title: 'First Quiz Completed',
      target: '1 quiz attempt',
      unlocked: quizAttempts.length >= 1,
      current: `${quizAttempts.length}/1`,
    },
    {
      id: 'ten_lessons',
      title: '10 Lessons Completed',
      target: '10 lessons completed',
      unlocked: completedCount >= 10,
      current: `${completedCount}/10`,
    },
    {
      id: 'five_subjects',
      title: '5 Subjects Explored',
      target: '5 distinct subjects',
      unlocked: exploredSubjectCount >= 5,
      current: `${exploredSubjectCount}/5`,
    },
    {
      id: 'hundred_flashcards',
      title: '100 Flashcards Reviewed',
      target: '100 cards reviewed',
      unlocked: totalFlashcardsReviewed >= 100,
      current: `${totalFlashcardsReviewed}/100`,
    },
  ];

  // Real 28-day activity calendar
  const activityCalendar = useMemo(() => {
    const counts = new Map<string, number>();
    const bump = (d: string | null) => {
      if (!d) return;
      counts.set(d, (counts.get(d) || 0) + 1);
    };
    progress.forEach((p) => {
      bump(toIsoDate(p.completedAt));
      bump(toIsoDate(p.lastAccessed));
    });
    quizAttempts.forEach((q) => bump(toIsoDate(q.completedAt)));
    savedReviewers.forEach((r) => bump(toIsoDate(r.createdAt)));
    flashcardSets.forEach((f) => bump(toIsoDate(f.updatedAt)));

    const days: Array<{ date: string; count: number }> = [];
    const now = new Date();
    for (let i = 27; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({ date: iso, count: counts.get(iso) || 0 });
    }
    return days;
  }, [progress, quizAttempts, savedReviewers, flashcardSets]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {mode === 'my-learning' ? 'My Learning' : 'Progress Tracker & Analytics'}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Personal lesson completion, quiz performance, flashcard mastery, study calendar, and activity-verified achievements.
        </p>
      </div>

      {/* 8 Real Metrics */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Lessons</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {lessons.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Completed Lessons</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            {completedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">In Progress / Incomplete</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {inProgressCount} / {incompleteCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Quiz Attempts · Avg</p>
          <p className="font-mono text-2xl font-semibold text-blue-700 tabular-nums mt-1">
            {quizAttempts.length} · {quizAttempts.length ? `${avgQuiz}%` : '—'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Saved Reviewers</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {savedReviewers.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Flashcard Sets</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {flashcardSets.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Cards Known</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            {totalFlashcardsKnown}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Subjects Explored</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {exploredSubjectCount}
          </p>
        </div>
      </section>

      {/* Progress Breakdown Views */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Curriculum Progress Breakdown
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['year', 'subject', 'chapter', 'lesson'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupBy(g)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize ${
                  groupBy === g ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                By {g}
              </button>
            ))}
          </div>
        </div>

        {groupBy === 'year' && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((yr) => {
              const yrLessons = lessons.filter((l) => l.yearNumber === yr);
              const done = yrLessons.filter(
                (l) => completedMap.get(l.lessonId)?.completionStatus === 'completed',
              ).length;
              const pct = yrLessons.length ? Math.round((done / yrLessons.length) * 100) : 0;
              return (
                <div key={yr} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-900 mb-2">
                    <span>Academic Year {yr}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {done} / {yrLessons.length} completed ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {groupBy === 'subject' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjects.map((sub) => {
              const subLessons = lessons.filter((l) => l.subjectId === sub.subjectId);
              const done = subLessons.filter(
                (l) => completedMap.get(l.lessonId)?.completionStatus === 'completed',
              ).length;
              const pct = subLessons.length ? Math.round((done / subLessons.length) * 100) : 0;
              return (
                <div key={sub.subjectId} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-500">
                        {sub.subjectCode} · Year {sub.yearNumber}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {sub.subjectName}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-700 tabular-nums shrink-0">
                      {done}/{subLessons.length}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {groupBy === 'chapter' && (
          <div className="space-y-3">
            {chapters.map((ch) => {
              const chLessons = lessons.filter((l) => l.chapterId === ch.chapterId);
              const done = chLessons.filter(
                (l) => completedMap.get(l.lessonId)?.completionStatus === 'completed',
              ).length;
              const pct = chLessons.length ? Math.round((done / chLessons.length) * 100) : 0;
              return (
                <div key={ch.chapterId} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-900 mb-1.5">
                    <span>{ch.chapterTitle}</span>
                    <span className="font-mono tabular-nums">
                      {done}/{chLessons.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {groupBy === 'lesson' && (
          <div className="divide-y divide-slate-100">
            {lessons.map((les) => {
              const p = completedMap.get(les.lessonId);
              const status = p?.completionStatus || 'not_started';
              return (
                <div key={les.lessonId} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Year {les.yearNumber}</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {les.lessonTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {status === 'completed' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : status === 'in_progress' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <Clock className="w-3.5 h-3.5" />
                        In Progress
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Not Started</span>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenLesson(les)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Activity Calendar & Real Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              28-Day Study Activity Calendar
            </h2>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {activityCalendar.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.count} learning event(s)`}
                className={`aspect-square rounded-md border flex items-center justify-center font-mono text-[10px] tabular-nums ${
                  day.count === 0
                    ? 'bg-slate-50 border-slate-200 text-slate-400'
                    : day.count === 1
                      ? 'bg-blue-100 border-blue-200 text-blue-900'
                      : 'bg-blue-600 border-blue-700 text-white font-semibold'
                }`}
              >
                {day.date.slice(8)}
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Reflects real recorded lesson opens, completions, quizzes, reviewers, and flashcard study.
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-indigo-600" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Verified Learning Achievements
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-lg border ${
                  ach.unlocked
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{ach.title}</h3>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      ach.unlocked ? 'text-emerald-700 font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {ach.current}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {ach.unlocked ? 'Unlocked' : `Goal: ${ach.target}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
