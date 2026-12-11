import { useEffect, useState } from 'react';
import {
  Bookmark,
  Edit3,
  FileText,
  HelpCircle,
  Layers,
  Printer,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { analyzeUploadedDocument, callAiReviewer } from '../lib/apiClient';
import {
  deleteReviewerRecord,
  logAiGeneration,
  makeSafeId,
  saveReviewerRecord,
} from '../lib/firestoreService';
import type {
  ChapterItem,
  GeneratedReviewerPayload,
  LessonItem,
  SavedReviewerItem,
  SubjectItem,
} from '../types/eduVault';

interface AiReviewerStudioProps {
  studentId: string;
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  savedReviewers: SavedReviewerItem[];
  initialLesson?: LessonItem | null;
  initialCustomSource?: { title: string; text: string; lessonId?: string } | null;
  initialReviewerId?: string | null;
  onReviewerSaved: (item: SavedReviewerItem) => void;
  onReviewerDeleted: (reviewerId: string) => void;
  onSendToFlashcards: (title: string, text: string, lessonId?: string) => void;
  onSendToQuiz: (title: string, text: string, lessonId?: string) => void;
  onBookmarkReviewer: (rev: SavedReviewerItem) => void;
}

const REVIEWER_TYPES = [
  'Quick Reviewer',
  'Detailed Reviewer',
  'Exam Reviewer',
  'Chapter Summary',
  'Key Concepts and Definitions',
] as const;

function formatReviewerToText(rev: GeneratedReviewerPayload): string {
  const parts: string[] = [
    `# ${rev.title}`,
    '',
    '## Introduction',
    rev.introduction,
    '',
    '## Main Concepts',
    ...(rev.mainConcepts || []).map((c) => `### ${c.heading}\n${c.detail}`),
    '',
    '## Important Definitions',
    ...(rev.importantDefinitions || []).map((d) => `- **${d.term}**: ${d.definition}`),
    '',
    '## Key Points',
    ...(rev.keyPoints || []).map((k) => `- ${k}`),
    '',
    '## Explanations',
    ...(rev.explanations || []).map((e) => `- ${e}`),
    '',
    '## Examples',
    ...(rev.examples || []).map((ex) => `- ${ex}`),
    '',
    '## Important Formulas',
    ...(rev.importantFormulas || []).map((f) => `- ${f}`),
    '',
    '## Study Tips',
    ...(rev.studyTips || []).map((t) => `- ${t}`),
    '',
    '## Summary',
    rev.summary,
    '',
    `Note: ${rev.sourceNote || 'AI-generated study reviewer for independent practice; not an official instructor-issued syllabus.'}`,
  ];
  return parts.join('\n');
}

export function AiReviewerStudio({
  studentId,
  subjects,
  chapters,
  lessons,
  savedReviewers,
  initialLesson,
  initialCustomSource,
  initialReviewerId,
  onReviewerSaved,
  onReviewerDeleted,
  onSendToFlashcards,
  onSendToQuiz,
  onBookmarkReviewer,
}: AiReviewerStudioProps) {
  const [sourceMode, setSourceMode] = useState<'lesson' | 'chapter' | 'document' | 'topic'>(
    initialCustomSource ? 'topic' : 'lesson',
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLesson?.lessonId || lessons[0]?.lessonId || '',
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>(chapters[0]?.chapterId || '');
  const [manualTopic, setManualTopic] = useState(initialCustomSource?.title || '');
  const [manualNotes, setManualNotes] = useState(
    initialCustomSource?.text ? initialCustomSource.text.slice(0, 12000) : '',
  );
  const [docTitle, setDocTitle] = useState('');
  const [docExtractedText, setDocExtractedText] = useState('');

  const [reviewerType, setReviewerType] = useState<(typeof REVIEWER_TYPES)[number]>('Detailed Reviewer');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');

  const [structuredReviewer, setStructuredReviewer] = useState<GeneratedReviewerPayload | null>(null);
  const [editableText, setEditableText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [activeReviewerId, setActiveReviewerId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [extractingDoc, setExtractingDoc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLesson) {
      setSourceMode('lesson');
      setSelectedLessonId(initialLesson.lessonId);
    }
  }, [initialLesson]);

  useEffect(() => {
    if (initialCustomSource) {
      setSourceMode('topic');
      setManualTopic(initialCustomSource.title);
      setManualNotes(initialCustomSource.text.slice(0, 12000));
    }
  }, [initialCustomSource]);

  useEffect(() => {
    if (initialReviewerId) {
      const target = savedReviewers.find((r) => r.reviewerId === initialReviewerId);
      if (target) {
        setActiveReviewerId(target.reviewerId);
        setStructuredReviewer(null);
        setEditableText(target.generatedContent);
        setIsEditing(false);
        setStatusMsg(`Loaded "${target.title}".`);
      }
    }
  }, [initialReviewerId, savedReviewers]);

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setExtractingDoc(true);
    try {
      const res = await analyzeUploadedDocument(file, 'extract_only');
      setDocTitle(res.fileName);
      setDocExtractedText(res.extractedText);
      setStatusMsg(`Extracted ${res.characterCount} characters from ${res.fileName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document extraction failed.');
    } finally {
      setExtractingDoc(false);
    }
  };

  const resolveSourcePayload = (): { title: string; text: string; lessonId?: string } | null => {
    if (sourceMode === 'lesson') {
      const les = lessons.find((l) => l.lessonId === selectedLessonId);
      if (!les) return null;
      const sub = subjects.find((s) => s.subjectId === les.subjectId);
      return {
        title: `${sub?.subjectCode || ''} ${les.lessonTitle}`.trim(),
        text: `${les.lessonDescription}\n\nObjectives:\n${les.learningObjectives.join('\n')}\n\n${les.lessonContent}\n\nExamples:\n${les.examples}\n\nFormulas:\n${les.formulas || ''}`,
        lessonId: les.lessonId,
      };
    }
    if (sourceMode === 'chapter') {
      const chap = chapters.find((c) => c.chapterId === selectedChapterId);
      if (!chap) return null;
      const chapLessons = lessons.filter((l) => l.chapterId === chap.chapterId);
      const combined = chapLessons
        .map((l) => `## ${l.lessonTitle}\n${l.lessonDescription}\n${l.lessonContent}`)
        .join('\n\n');
      return {
        title: chap.chapterTitle,
        text: combined || chap.chapterDescription,
      };
    }
    if (sourceMode === 'document') {
      if (!docExtractedText.trim()) return null;
      return {
        title: docTitle || 'Uploaded Study Document',
        text: docExtractedText,
      };
    }
    if (!manualTopic.trim()) return null;
    return {
      title: manualTopic.trim(),
      text: manualNotes.trim()
        ? `${manualTopic.trim()}\n\n${manualNotes.trim()}`
        : `Generate an accurate Computer Engineering study reviewer covering ${manualTopic.trim()}.`,
    };
  };

  const handleGenerate = async () => {
    setError(null);
    setStatusMsg(null);
    const source = resolveSourcePayload();
    if (!source || source.text.trim().length < 10) {
      setError('Please select a valid lesson, chapter, extracted document, or enter a topic.');
      return;
    }

    setLoading(true);
    try {
      const res = await callAiReviewer({
        sourceTitle: source.title,
        sourceText: source.text,
        reviewerType,
        difficulty,
      });
      setStructuredReviewer(res.reviewer);
      setEditableText(formatReviewerToText(res.reviewer));
      setActiveReviewerId(null);
      setIsEditing(false);

      void logAiGeneration({
        studentId,
        contentType: 'reviewer',
        sourceId: source.lessonId || '',
        sourceTitle: source.title,
        generatedSummary: res.reviewer.summary?.slice(0, 400),
        modelInformation: res.model,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate reviewer.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editableText.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const source = resolveSourcePayload();
      const reviewerId = activeReviewerId || makeSafeId('rev');
      const isUpdate = Boolean(activeReviewerId);
      const titleLine =
        structuredReviewer?.title ||
        editableText.split('\n')[0]?.replace(/^#\s*/, '').trim() ||
        source?.title ||
        'Saved Study Reviewer';

      const record: SavedReviewerItem = {
        reviewerId,
        studentId,
        title: titleLine.slice(0, 220),
        sourceLesson: source?.title || 'Custom Topic',
        sourceLessonId: source?.lessonId || '',
        reviewerType,
        difficulty,
        generatedContent: editableText.slice(0, 45000),
      };

      await saveReviewerRecord(record, isUpdate);
      setActiveReviewerId(reviewerId);
      onReviewerSaved(record);
      setStatusMsg('Reviewer saved to your personal library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save reviewer.');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSaved = (item: SavedReviewerItem) => {
    setActiveReviewerId(item.reviewerId);
    setStructuredReviewer(null);
    setEditableText(item.generatedContent);
    setIsEditing(false);
    setStatusMsg(`Loaded "${item.title}".`);
  };

  const handleDeleteSaved = async (reviewerId: string) => {
    setError(null);
    try {
      await deleteReviewerRecord(reviewerId);
      onReviewerDeleted(reviewerId);
      if (activeReviewerId === reviewerId) {
        setActiveReviewerId(null);
        setEditableText('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete reviewer.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-2xl font-bold text-slate-900">AI Reviewer Generator</h1>
        <p className="text-sm text-slate-600 mt-1">
          Create structured study reviewers from lessons, chapters, uploaded documents, or topics—then edit, save, print, or convert into quizzes and flashcards.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Configuration & Saved Library */}
        <aside className="xl:col-span-4 space-y-5 no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Source & Options
            </h2>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(['lesson', 'chapter', 'document', 'topic'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSourceMode(m)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    sourceMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {sourceMode === 'lesson' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Lesson
                </label>
                <select
                  value={selectedLessonId}
                  onChange={(e) => setSelectedLessonId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {lessons.map((l) => (
                    <option key={l.lessonId} value={l.lessonId}>
                      Year {l.yearNumber} · {l.lessonTitle}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {sourceMode === 'chapter' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Chapter
                </label>
                <select
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {chapters.map((c) => (
                    <option key={c.chapterId} value={c.chapterId}>
                      {c.chapterTitle}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {sourceMode === 'document' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Upload PDF, DOCX, or TXT
                </label>
                <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-indigo-400 text-xs text-slate-600">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  <span>{extractingDoc ? 'Extracting text...' : docTitle || 'Choose file'}</span>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                  />
                </label>
              </div>
            )}

            {sourceMode === 'topic' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Topic Title</label>
                  <input
                    type="text"
                    value={manualTopic}
                    onChange={(e) => setManualTopic(e.target.value)}
                    placeholder="e.g., Karnaugh Maps & Boolean Simplification"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Study Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    placeholder="Paste key notes or concepts to prioritize..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reviewer Type
                </label>
                <select
                  value={reviewerType}
                  onChange={(e) => setReviewerType(e.target.value as (typeof REVIEWER_TYPES)[number])}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {REVIEWER_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || extractingDoc}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Generating Reviewer...' : 'Generate Reviewer'}
            </button>
          </div>

          {/* Saved Reviewers List */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
              Saved Reviewers ({savedReviewers.length})
            </h2>
            {savedReviewers.length === 0 ? (
              <p className="text-xs text-slate-500">
                Save generated reviewers to revisit, edit, or export them anytime.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {savedReviewers.map((rev) => (
                  <div
                    key={rev.reviewerId}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                      activeReviewerId === rev.reviewerId
                        ? 'bg-indigo-50 border-indigo-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(rev)}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-xs font-semibold text-slate-900 truncate">{rev.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {rev.reviewerType} · {rev.difficulty}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookmarkReviewer(rev)}
                      className="p-1.5 text-slate-500 hover:text-blue-600"
                      title="Bookmark reviewer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSaved(rev.reviewerId)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                      title="Delete reviewer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Generated Reviewer Output & Actions */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 print-surface">
          {error && (
            <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 no-print">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 no-print">
              {statusMsg}
            </div>
          )}

          {!editableText ? (
            <div className="py-20 text-center max-w-md mx-auto">
              <FileText className="w-9 h-9 text-indigo-500 mx-auto mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                No Reviewer Generated Yet
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Choose a source lesson, chapter, uploaded document, or custom topic on the left and click Generate Reviewer.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 no-print">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {isEditing ? 'Preview Mode' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saving ? 'Saving...' : 'Save Reviewer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Export PDF / Print
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSendToFlashcards(
                        structuredReviewer?.title || 'Reviewer Flashcards',
                        editableText,
                        selectedLessonId,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Create Flashcards
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSendToQuiz(
                        structuredReviewer?.title || 'Reviewer Practice Quiz',
                        editableText,
                        selectedLessonId,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Generate Quiz
                  </button>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  rows={22}
                  value={editableText}
                  onChange={(e) => {
                    setEditableText(e.target.value);
                    setStructuredReviewer(null);
                  }}
                  className="w-full p-4 font-mono text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 leading-relaxed"
                />
              ) : structuredReviewer ? (
                <div className="space-y-6 text-sm text-slate-700">
                  <header className="border-b border-slate-200 pb-4">
                    <p className="text-xs font-mono text-indigo-700 mb-1">
                      AI-Generated Study Aid · {reviewerType} · {difficulty}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {structuredReviewer.title}
                    </h2>
                    <p className="mt-2 leading-relaxed">{structuredReviewer.introduction}</p>
                  </header>

                  {structuredReviewer.mainConcepts?.length > 0 && (
                    <section className="space-y-3">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Main Concepts
                      </h3>
                      {structuredReviewer.mainConcepts.map((mc, i) => (
                        <div key={i} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                          <h4 className="font-semibold text-slate-900 mb-1">{mc.heading}</h4>
                          <p className="text-sm leading-relaxed">{mc.detail}</p>
                        </div>
                      ))}
                    </section>
                  )}

                  {structuredReviewer.importantDefinitions?.length > 0 && (
                    <section>
                      <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Important Definitions
                      </h3>
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg px-4">
                        {structuredReviewer.importantDefinitions.map((def, i) => (
                          <div key={i} className="py-2.5">
                            <span className="font-semibold text-slate-900">{def.term}: </span>
                            <span>{def.definition}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {structuredReviewer.keyPoints?.length > 0 && (
                    <section>
                      <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Key Points
                      </h3>
                      <ul className="list-disc pl-5 space-y-1.5">
                        {structuredReviewer.keyPoints.map((kp, i) => (
                          <li key={i}>{kp}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {structuredReviewer.examples?.length > 0 && (
                    <section>
                      <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Examples
                      </h3>
                      <ul className="list-disc pl-5 space-y-1.5">
                        {structuredReviewer.examples.map((ex, i) => (
                          <li key={i}>{ex}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {structuredReviewer.importantFormulas?.length > 0 && (
                    <section className="p-4 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs space-y-1.5">
                      <h3 className="font-sans text-xs font-semibold text-blue-300">
                        Important Formulas
                      </h3>
                      {structuredReviewer.importantFormulas.map((f, i) => (
                        <p key={i}>{f}</p>
                      ))}
                    </section>
                  )}

                  {structuredReviewer.studyTips?.length > 0 && (
                    <section>
                      <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
                        Study Tips
                      </h3>
                      <ul className="list-disc pl-5 space-y-1.5">
                        {structuredReviewer.studyTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <section className="pt-4 border-t border-slate-200">
                    <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                      Summary
                    </h3>
                    <p className="leading-relaxed">{structuredReviewer.summary}</p>
                    <p className="text-xs text-slate-500 mt-3">
                      {structuredReviewer.sourceNote ||
                        'Generated by EDUVAULT AI for personal study. Verify against course syllabus and instructor guidance.'}
                    </p>
                  </section>
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
                  {editableText}
                </pre>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
