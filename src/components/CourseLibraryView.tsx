import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FileText,
  HelpCircle,
  Search,
} from 'lucide-react';
import { YEAR_IMAGE_URLS } from '../data/demoCurriculum';
import { isSafeHref } from '../lib/urlSafety';
import type {
  AcademicYearItem,
  BookmarkItem,
  ChapterItem,
  LearningResourceItem,
  LessonItem,
  StudentProgressItem,
  SubjectItem,
} from '../types/eduVault';
import { SafeImage } from './SafeImage';

interface CourseLibraryViewProps {
  mode: 'explore-years' | 'course-library';
  academicYears: AcademicYearItem[];
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  resources: LearningResourceItem[];
  progress: StudentProgressItem[];
  bookmarks: BookmarkItem[];
  selectedYearFilter: number | 'all';
  selectedSubjectId: string | null;
  onSelectYearFilter: (year: number | 'all') => void;
  onSelectSubject: (subjectId: string | null) => void;
  onOpenLesson: (lesson: LessonItem) => void;
  onStartQuizForSubject: (subject: SubjectItem) => void;
  onToggleBookmark: (payload: Omit<BookmarkItem, 'bookmarkId' | 'studentId' | 'createdAt'>) => void;
}

export function CourseLibraryView({
  mode,
  academicYears,
  subjects,
  chapters,
  lessons,
  resources,
  progress,
  bookmarks,
  selectedYearFilter,
  selectedSubjectId,
  onSelectYearFilter,
  onSelectSubject,
  onOpenLesson,
  onStartQuizForSubject,
  onToggleBookmark,
}: CourseLibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lessonTypeFilter, setLessonTypeFilter] = useState<string>('all');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string>('all');

  const completedSet = useMemo(
    () => new Set(progress.filter((p) => p.completionStatus === 'completed').map((p) => p.lessonId)),
    [progress],
  );

  const isBookmarked = (type: BookmarkItem['contentType'], id: string) =>
    bookmarks.some((b) => b.contentType === type && b.contentId === id);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.subjectId === selectedSubjectId) || null,
    [subjects, selectedSubjectId],
  );

  const matchingLessonsGlobal = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && lessonTypeFilter === 'all') return [];
    return lessons.filter((l) => {
      const sub = subjects.find((s) => s.subjectId === l.subjectId);
      const matchesYear = selectedYearFilter === 'all' || l.yearNumber === selectedYearFilter;
      const matchesType = lessonTypeFilter === 'all' || l.lessonType === lessonTypeFilter;
      const matchesQuery =
        !q ||
        l.lessonTitle.toLowerCase().includes(q) ||
        l.lessonDescription.toLowerCase().includes(q) ||
        l.lessonContent.toLowerCase().includes(q) ||
        l.importantTerms.some((t) => t.toLowerCase().includes(q)) ||
        (sub?.subjectName.toLowerCase().includes(q) ?? false);
      return matchesYear && matchesType && matchesQuery;
    });
  }, [lessons, subjects, searchQuery, selectedYearFilter, lessonTypeFilter]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((s) => {
      const matchesYear = selectedYearFilter === 'all' || s.yearNumber === selectedYearFilter;
      if (!matchesYear) return false;
      if (resourceTypeFilter !== 'all') {
        const hasMatchingRes = resources.some(
          (r) => r.subjectId === s.subjectId && r.resourceType === resourceTypeFilter,
        );
        if (!hasMatchingRes) return false;
      }
      if (!q) return true;
      const hasMatchingLesson = lessons.some(
        (l) =>
          l.subjectId === s.subjectId &&
          (l.lessonTitle.toLowerCase().includes(q) || l.lessonContent.toLowerCase().includes(q)),
      );
      return (
        s.subjectName.toLowerCase().includes(q) ||
        s.subjectCode.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        hasMatchingLesson
      );
    });
  }, [subjects, lessons, resources, searchQuery, selectedYearFilter, resourceTypeFilter]);

  // Subject Detail View
  if (activeSubject) {
    const subjectChapters = chapters.filter((c) => c.subjectId === activeSubject.subjectId);
    const subjectLessons = lessons
      .filter((l) => l.subjectId === activeSubject.subjectId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const subjectResources = resources.filter((r) => r.subjectId === activeSubject.subjectId);
    const bookmarked = isBookmarked('subject', activeSubject.subjectId);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectSubject(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Subject Library
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  contentType: 'subject',
                  contentId: activeSubject.subjectId,
                  title: `${activeSubject.subjectCode} · ${activeSubject.subjectName}`,
                  subtitle: `Year ${activeSubject.yearNumber}`,
                  yearNumber: activeSubject.yearNumber,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                bookmarked
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {bookmarked ? 'Bookmarked' : 'Bookmark Subject'}
            </button>

            <button
              type="button"
              onClick={() => onStartQuizForSubject(activeSubject)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Practice Quiz
            </button>
          </div>
        </div>

        {/* Subject Overview Banner */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <div className="text-xs font-mono text-slate-500 mb-2">
                {activeSubject.subjectCode} · Year {activeSubject.yearNumber} ·{' '}
                {subjectLessons.length} Lessons · {subjectResources.length} Resources
                {activeSubject.isSampleDemo ? ' · Sample Demonstration Subject' : ''}
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900 mb-3">
                {activeSubject.subjectName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                {activeSubject.description}
              </p>

              <div>
                <h2 className="text-xs font-semibold text-slate-800 mb-2">Learning Objectives</h2>
                <ul className="space-y-1.5">
                  {activeSubject.objectives.map((obj, idx) => (
                    <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200">
              <SafeImage
                src={activeSubject.imageUrl || YEAR_IMAGE_URLS[activeSubject.yearNumber]}
                alt={activeSubject.subjectName}
                className="w-full h-full object-cover"
                fallbackLabel={activeSubject.subjectCode}
              />
            </div>
          </div>
        </div>

        {/* Chapters & Lessons */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Course Outline & Lessons
            </h2>
            {(subjectChapters.length > 0
              ? subjectChapters
              : [
                  {
                    chapterId: 'default',
                    subjectId: activeSubject.subjectId,
                    chapterTitle: 'Course Lessons',
                    chapterDescription: 'Ordered lessons for this subject.',
                    displayOrder: 1,
                    status: 'published' as const,
                  },
                ]
            ).map((chap) => {
              const chapLessons =
                chap.chapterId === 'default'
                  ? subjectLessons
                  : subjectLessons.filter((l) => l.chapterId === chap.chapterId);
              const displayed = chapLessons;
              return (
                <div key={chap.chapterId} className="bg-white border border-slate-200 rounded-xl p-5">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {chap.chapterTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-4">{chap.chapterDescription}</p>

                  {displayed.length === 0 ? (
                    <p className="text-xs text-slate-500 py-2">
                      No lessons assigned to this chapter yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {displayed.map((les, idx) => {
                        const done = completedSet.has(les.lessonId);
                        return (
                          <div
                            key={les.lessonId}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                <span className="font-mono text-slate-700">
                                  Lesson {idx + 1}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="capitalize">{les.lessonType.replace('_', ' ')}</span>
                                {done && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-700 font-medium">Completed</span>
                                  </>
                                )}
                              </div>
                              <h4 className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                                {les.lessonTitle}
                              </h4>
                              <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                                {les.lessonDescription}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenLesson(les)}
                              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 shrink-0 whitespace-nowrap"
                            >
                              Read Lesson
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Available Subject Resources */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Available Resources
            </h2>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              {subjectResources.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No uploaded learning resources are attached to this subject yet.
                </p>
              ) : (
                subjectResources.map((res) => (
                  <div key={res.resourceId} className="p-3.5 rounded-lg border border-slate-200">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-slate-500 uppercase">
                          {res.resourceType} · {(res.fileSize / 1024).toFixed(1)} KB
                        </p>
                        <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                          {res.resourceName}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {res.resourceDescription}
                        </p>
                        {isSafeHref(res.fileUrl) && (
                          <a
                            href={res.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-2 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Open Resource
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {mode === 'explore-years' ? 'Explore Academic Years' : 'Course Library'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse BS Computer Engineering subjects and search lessons across all four academic years.
          </p>
        </div>
      </div>

      {/* 4 Academic Year Cards (Always visible in Explore Years, compact filter in Course Library) */}
      {mode === 'explore-years' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {academicYears.map((yr) => {
            const yrSubjects = subjects.filter((s) => s.yearNumber === yr.yearNumber);
            const yrLessons = lessons.filter((l) => l.yearNumber === yr.yearNumber);
            const active = selectedYearFilter === yr.yearNumber;
            return (
              <div
                key={yr.yearId}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col sm:flex-row transition-colors ${
                  active ? 'border-blue-500' : 'border-slate-200'
                }`}
              >
                <div className="sm:w-44 aspect-[4/3] sm:aspect-auto shrink-0 border-b sm:border-b-0 sm:border-r border-slate-200">
                  <SafeImage
                    src={yr.imageUrl || YEAR_IMAGE_URLS[yr.yearNumber]}
                    alt={yr.yearTitle}
                    className="w-full h-full object-cover"
                    fallbackLabel={yr.yearTitle}
                  />
                </div>
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-xs font-mono text-blue-700 mb-1">
                      Year {yr.yearNumber} · {yrSubjects.length} Subjects · {yrLessons.length} Lessons
                    </p>
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      {yr.yearTitle}
                    </h2>
                    <p className="text-xs font-medium text-slate-700 mt-0.5">{yr.subtitle}</p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{yr.description}</p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onSelectYearFilter(yr.yearNumber)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <span>Browse Year {yr.yearNumber} Subjects</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Search & Multi-Facet Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search lessons or subjects across all 4 years (e.g., "Boolean Algebra", "CPU")...'
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={lessonTypeFilter}
              onChange={(e) => setLessonTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Lesson Types</option>
              <option value="lecture">Lecture</option>
              <option value="lab">Lab</option>
              <option value="problem_set">Problem Set</option>
              <option value="reading">Reading</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={resourceTypeFilter}
              onChange={(e) => setResourceTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Resource Types</option>
              <option value="pdf">PDF</option>
              <option value="docx">DOCX</option>
              <option value="guide">Study Guide</option>
              <option value="reviewer">Reviewer</option>
              <option value="exercise">Practice Exercise</option>
              <option value="video">Video</option>
            </select>
          </div>
        </div>

        {/* Year Segmented Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 1, 2, 3, 4] as const).map((yr) => (
            <button
              key={String(yr)}
              type="button"
              onClick={() => onSelectYearFilter(yr)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedYearFilter === yr
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {yr === 'all' ? 'All 4 Years' : `Year ${yr}`}
            </button>
          ))}
        </div>
      </div>

      {/* Cross-Year Lesson Search Results (when searching or filtering lesson type) */}
      {(searchQuery.trim() || lessonTypeFilter !== 'all') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Matching Lessons Across Curriculum
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {matchingLessonsGlobal.length} found
            </span>
          </div>
          {matchingLessonsGlobal.length === 0 ? (
            <p className="text-sm text-slate-500">
              No lessons matched your query across the four academic years.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {matchingLessonsGlobal.slice(0, 12).map((les) => {
                const sub = subjects.find((s) => s.subjectId === les.subjectId);
                return (
                  <div
                    key={les.lessonId}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        Year {les.yearNumber} · {sub?.subjectCode} · {sub?.subjectName} ·{' '}
                        <span className="capitalize">{les.lessonType.replace('_', ' ')}</span>
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {les.lessonTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(les)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shrink-0"
                    >
                      Open Lesson
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Subject Cards Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {selectedYearFilter === 'all'
              ? 'All Subjects (Years 1–4)'
              : `Year ${selectedYearFilter} Subjects`}
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {filteredSubjects.length} subjects
          </span>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm text-slate-600">
              No subjects matched your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredSubjects.map((sub) => {
              const subLessonsCount = lessons.filter((l) => l.subjectId === sub.subjectId).length;
              const subResourcesCount = resources.filter((r) => r.subjectId === sub.subjectId).length;
              return (
                <div
                  key={sub.subjectId}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-blue-400 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/9] bg-slate-100 border-b border-slate-200 overflow-hidden">
                      <SafeImage
                        src={sub.imageUrl || YEAR_IMAGE_URLS[sub.yearNumber]}
                        alt={sub.subjectName}
                        className="w-full h-full object-cover"
                        fallbackLabel={`${sub.subjectCode} · ${sub.subjectName}`}
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-xs text-slate-500 font-mono mb-1.5">
                        {sub.subjectCode} · Year {sub.yearNumber} · {subLessonsCount} lessons ·{' '}
                        {subResourcesCount} materials
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {sub.subjectName}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                        {sub.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {sub.isSampleDemo ? 'Sample Curriculum' : 'Curriculum Subject'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectSubject(sub.subjectId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      View Subject
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
