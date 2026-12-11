import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  FileText,
  HelpCircle,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { callAiTutor } from '../lib/apiClient';
import { isSafeHref } from '../lib/urlSafety';
import type {
  BookmarkItem,
  ChatMessage,
  LearningResourceItem,
  LessonItem,
  StudentProgressItem,
  SubjectItem,
} from '../types/eduVault';
import { MarkdownRenderer } from './MarkdownRenderer';

interface LessonViewerProps {
  lesson: LessonItem;
  subject?: SubjectItem;
  subjectLessons: LessonItem[];
  resources: LearningResourceItem[];
  progress?: StudentProgressItem;
  isBookmarked: boolean;
  onBackToSubject: () => void;
  onNavigateLesson: (lesson: LessonItem) => void;
  onToggleBookmark: (payload: Omit<BookmarkItem, 'bookmarkId' | 'studentId' | 'createdAt'>) => void;
  onToggleComplete: (lesson: LessonItem, completed: boolean) => Promise<void>;
  onOpenAiTutorPage: (lesson: LessonItem) => void;
  onGenerateReviewer: (lesson: LessonItem) => void;
  onGenerateQuiz: (lesson: LessonItem) => void;
}

const SUGGESTED_PROMPTS = [
  'Explain in Simple Words',
  'Give an Example',
  'Explain Step by Step',
  'Create a Real-World Application',
  'Compare Two Concepts',
  'Test My Understanding',
];

export function LessonViewer({
  lesson,
  subject,
  subjectLessons,
  resources,
  progress,
  isBookmarked,
  onBackToSubject,
  onNavigateLesson,
  onToggleBookmark,
  onToggleComplete,
  onOpenAiTutorPage,
  onGenerateReviewer,
  onGenerateQuiz,
}: LessonViewerProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [promptInput, setPromptInput] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [togglingComplete, setTogglingComplete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const sorted = [...subjectLessons].sort((a, b) => a.displayOrder - b.displayOrder);
  const idx = sorted.findIndex((l) => l.lessonId === lesson.lessonId);
  const prevLesson = idx > 0 ? sorted[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;
  const isCompleted = progress?.completionStatus === 'completed';

  const attachedResources = resources.filter(
    (r) => r.lessonId === lesson.lessonId || r.subjectId === lesson.subjectId,
  );

  const askTutor = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loadingAi) return;
    setAiError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setPromptInput('');
    setLoadingAi(true);

    try {
      const res = await callAiTutor({
        message: trimmed,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        lessonContext: {
          lessonTitle: lesson.lessonTitle,
          subjectName: subject?.subjectName,
          yearNumber: lesson.yearNumber,
          learningObjectives: lesson.learningObjectives,
          lessonContent: lesson.lessonContent,
          examples: lesson.examples,
        },
      });
      setMessages([
        ...nextHistory,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Tutor.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleToggleComplete = async () => {
    setTogglingComplete(true);
    setActionError(null);
    try {
      await onToggleComplete(lesson, !isCompleted);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update completion status.');
    } finally {
      setTogglingComplete(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSubject}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {subject?.subjectName || 'Subject'}
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onToggleBookmark({
                contentType: 'lesson',
                contentId: lesson.lessonId,
                title: lesson.lessonTitle,
                subtitle: subject?.subjectName || `Year ${lesson.yearNumber}`,
                yearNumber: lesson.yearNumber,
              })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              isBookmarked
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>

          <button
            type="button"
            onClick={handleToggleComplete}
            disabled={togglingComplete}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              isCompleted
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? 'Completed' : 'Mark as Completed'}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI About This Lesson
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {/* Main Reader Surface */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <article className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
          <header className="border-b border-slate-200 pb-5">
            <p className="text-xs font-mono text-slate-500 mb-2">
              {subject?.subjectCode || 'CpE'} · {subject?.subjectName || 'Computer Engineering'} ·
              Year {lesson.yearNumber} · {lesson.lessonType.replace('_', ' ')}
              {lesson.isSampleDemo ? ' · Sample Lesson' : ''}
            </p>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-slate-900 text-balance">
              {lesson.lessonTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {lesson.lessonDescription}
            </p>
          </header>

          {/* Learning Objectives */}
          {lesson.learningObjectives.length > 0 && (
            <section className="bg-slate-50 border border-slate-200 rounded-lg p-5">
              <h2 className="font-display text-sm font-semibold text-slate-900 mb-2.5">
                Learning Objectives
              </h2>
              <ul className="space-y-1.5">
                {lesson.learningObjectives.map((obj, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Core Content */}
          <section>
            <MarkdownRenderer content={lesson.lessonContent} />
          </section>

          {/* Mathematical Formulas */}
          {lesson.formulas && (
            <section className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <h2 className="text-xs font-semibold text-slate-700 mb-1.5">Key Formulas</h2>
              <p className="font-mono text-sm text-slate-900 whitespace-pre-wrap">
                {lesson.formulas}
              </p>
            </section>
          )}

          {/* Code Snippet */}
          {lesson.codeSnippet && (
            <section>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <Code2 className="w-4 h-4 text-blue-600" />
                <span>Code Example</span>
              </div>
              <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                <code>{lesson.codeSnippet}</code>
              </pre>
            </section>
          )}

          {/* Worked Examples */}
          {lesson.examples && (
            <section className="p-5 rounded-lg bg-blue-50/50 border border-blue-200">
              <h2 className="font-display text-sm font-semibold text-slate-900 mb-2">
                Worked Example
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {lesson.examples}
              </p>
            </section>
          )}

          {/* Embedded Video (External) */}
          {isSafeHref(lesson.videoUrl) && (
            <section>
              <h2 className="font-display text-sm font-semibold text-slate-900 mb-2">
                Video Reference
              </h2>
              <a
                href={lesson.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:underline break-all"
              >
                {lesson.videoUrl}
              </a>
            </section>
          )}

          {/* Practice Exercises */}
          {lesson.practiceExercises.length > 0 && (
            <section className="pt-4 border-t border-slate-200">
              <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
                Practice Exercises
              </h2>
              <ol className="space-y-2 list-decimal pl-5 text-sm text-slate-700">
                {lesson.practiceExercises.map((ex, i) => (
                  <li key={i} className="leading-relaxed">
                    {ex}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* References */}
          {lesson.references.length > 0 && (
            <section className="pt-4 border-t border-slate-200">
              <h2 className="text-xs font-semibold text-slate-700 mb-2">References & Source Note</h2>
              <ul className="space-y-1 text-xs text-slate-500">
                {lesson.references.map((ref, i) => (
                  <li key={i}>· {ref}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Previous / Next Navigation */}
          <footer className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => onNavigateLesson(prevLesson)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous: {prevLesson.lessonTitle}
              </button>
            ) : (
              <span />
            )}
            {nextLesson && (
              <button
                type="button"
                onClick={() => onNavigateLesson(nextLesson)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Next: {nextLesson.lessonTitle}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </footer>
        </article>

        {/* Right Study Companion Column */}
        <aside className="xl:col-span-4 space-y-5">
          {/* AI Study Launchers */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Study Tools for This Lesson
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Launch Gemini AI tools pre-loaded with this lesson&apos;s objectives and explanations.
            </p>
            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask AI About This Lesson
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onGenerateReviewer(lesson)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" />
                  Generate Reviewer
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onGenerateQuiz(lesson)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                <span className="inline-flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Generate Quiz
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenAiTutorPage(lesson)}
                className="w-full text-center py-2 text-xs font-medium text-indigo-700 hover:underline"
              >
                Open in Full AI Tutor Workspace
              </button>
            </div>
          </div>

          {/* Important Terms */}
          {lesson.importantTerms.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
                Important Terms
              </h2>
              <div className="divide-y divide-slate-100">
                {lesson.importantTerms.map((term, i) => (
                  <div key={i} className="py-2 text-xs font-medium text-slate-700">
                    {term}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Subject Resources */}
          {attachedResources.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
                Subject Materials
              </h2>
              <div className="space-y-2.5">
                {attachedResources.map((r) => (
                  <div key={r.resourceId} className="text-xs border border-slate-200 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 text-slate-500 font-mono uppercase mb-1">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                      <span>{r.resourceType}</span>
                    </div>
                    <p className="font-semibold text-slate-900">{r.resourceName}</p>
                    {isSafeHref(r.fileUrl) && (
                      <a
                        href={r.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-1.5 text-blue-600 font-semibold hover:underline"
                      >
                        Open File
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Slide-Over "Ask AI About This Lesson" Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="w-full max-w-xl bg-white h-full border-l border-slate-200 flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>EDUVAULT AI Tutor · Lesson Context Active</span>
                </div>
                <h2 className="font-display text-sm font-bold text-slate-900 truncate mt-0.5">
                  {lesson.lessonTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="Close AI Tutor drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 bg-slate-50 flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() =>
                    askTutor(
                      `${act} regarding "${lesson.lessonTitle}" from ${subject?.subjectName || 'this lesson'}.`,
                    )
                  }
                  disabled={loadingAi}
                  className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-700 hover:border-indigo-400 hover:text-indigo-700 transition-colors"
                >
                  {act}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="p-4 rounded-lg bg-indigo-50/60 border border-indigo-100 text-xs text-slate-700 leading-relaxed">
                  Ask any question about <strong>{lesson.lessonTitle}</strong>. Gemini prioritizes this lesson&apos;s text and clearly notes when providing extra engineering examples.
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-xl text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-slate-900 text-white ml-8'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 mr-4'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    <MarkdownRenderer content={m.content} />
                  ) : (
                    <p>{m.content}</p>
                  )}
                </div>
              ))}

              {loadingAi && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  Analyzing lesson context and generating explanation...
                </div>
              )}

              {aiError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {aiError}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askTutor(promptInput);
              }}
              className="p-4 border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask a question about this lesson..."
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={loadingAi || !promptInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
