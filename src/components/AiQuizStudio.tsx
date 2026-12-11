import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  History,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { analyzeUploadedDocument, callAiQuiz } from '../lib/apiClient';
import { logAiGeneration, makeSafeId, saveQuizAttemptRecord } from '../lib/firestoreService';
import type {
  ChapterItem,
  LessonItem,
  QuizAnswerRecord,
  QuizAttemptItem,
  QuizQuestion,
  SubjectItem,
} from '../types/eduVault';

interface AiQuizStudioProps {
  studentId: string;
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  quizAttempts: QuizAttemptItem[];
  initialLesson?: LessonItem | null;
  initialSubject?: SubjectItem | null;
  initialCustomSource?: { title: string; text: string; lessonId?: string } | null;
  onAttemptSaved: (attempt: QuizAttemptItem) => void;
}

export function AiQuizStudio({
  studentId,
  subjects,
  chapters,
  lessons,
  quizAttempts,
  initialLesson,
  initialSubject,
  initialCustomSource,
  onAttemptSaved,
}: AiQuizStudioProps) {
  const [sourceMode, setSourceMode] = useState<'lesson' | 'subject' | 'chapter' | 'document' | 'topic'>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState(
    initialLesson?.lessonId || lessons[0]?.lessonId || '',
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    initialSubject?.subjectId || subjects[0]?.subjectId || '',
  );
  const [selectedChapterId, setSelectedChapterId] = useState(chapters[0]?.chapterId || '');
  const [manualTopic, setManualTopic] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docText, setDocText] = useState('');

  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [questionType, setQuestionType] = useState<
    'Multiple Choice' | 'True or False' | 'Identification' | 'Short Answer' | 'Mixed'
  >('Multiple Choice');
  const [practiceImmediateFeedback, setPracticeImmediateFeedback] = useState(false);

  const [activeQuizTitle, setActiveQuizTitle] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttemptItem | null>(null);
  const [onlyIncorrectReview, setOnlyIncorrectReview] = useState(false);
  const [viewingHistoryAttempt, setViewingHistoryAttempt] = useState<QuizAttemptItem | null>(null);

  const [loading, setLoading] = useState(false);
  const [extractingDoc, setExtractingDoc] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLesson) {
      setSourceMode('lesson');
      setSelectedLessonId(initialLesson.lessonId);
    }
  }, [initialLesson]);

  useEffect(() => {
    if (initialSubject) {
      setSourceMode('subject');
      setSelectedSubjectId(initialSubject.subjectId);
    }
  }, [initialSubject]);

  useEffect(() => {
    if (initialCustomSource) {
      setSourceMode('topic');
      setManualTopic(initialCustomSource.title);
      setManualNotes(initialCustomSource.text.slice(0, 12000));
    }
  }, [initialCustomSource]);

  const handleUploadDoc = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setExtractingDoc(true);
    try {
      const res = await analyzeUploadedDocument(file, 'extract_only');
      setDocTitle(res.fileName);
      setDocText(res.extractedText);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document extraction failed.');
    } finally {
      setExtractingDoc(false);
    }
  };

  const resolveSource = (): {
    title: string;
    text: string;
    subjectId?: string;
    lessonId?: string;
  } | null => {
    if (sourceMode === 'lesson') {
      const l = lessons.find((x) => x.lessonId === selectedLessonId);
      if (!l) return null;
      return {
        title: l.lessonTitle,
        text: `${l.lessonDescription}\n${l.learningObjectives.join('\n')}\n${l.lessonContent}\n${l.examples}`,
        subjectId: l.subjectId,
        lessonId: l.lessonId,
      };
    }
    if (sourceMode === 'subject') {
      const s = subjects.find((x) => x.subjectId === selectedSubjectId);
      if (!s) return null;
      const subLessons = lessons.filter((l) => l.subjectId === s.subjectId);
      return {
        title: `${s.subjectCode} · ${s.subjectName}`,
        text: `${s.description}\n\n${subLessons.map((l) => `${l.lessonTitle}\n${l.lessonContent}`).join('\n\n')}`,
        subjectId: s.subjectId,
      };
    }
    if (sourceMode === 'chapter') {
      const c = chapters.find((x) => x.chapterId === selectedChapterId);
      if (!c) return null;
      const chapLessons = lessons.filter((l) => l.chapterId === c.chapterId);
      return {
        title: c.chapterTitle,
        text: chapLessons.map((l) => `${l.lessonTitle}\n${l.lessonContent}`).join('\n\n') || c.chapterDescription,
        subjectId: c.subjectId,
      };
    }
    if (sourceMode === 'document') {
      if (!docText.trim()) return null;
      return { title: docTitle || 'Uploaded Document', text: docText };
    }
    if (!manualTopic.trim()) return null;
    return {
      title: manualTopic.trim(),
      text: manualNotes.trim()
        ? `${manualTopic.trim()}\n\n${manualNotes.trim()}`
        : `Topic: ${manualTopic.trim()}. Generate Computer Engineering practice questions.`,
    };
  };

  const handleGenerateQuiz = async () => {
    setError(null);
    const src = resolveSource();
    if (!src || src.text.trim().length < 10) {
      setError('Select a valid lesson, subject, chapter, extracted document, or topic.');
      return;
    }

    setLoading(true);
    setSubmittedAttempt(null);
    setViewingHistoryAttempt(null);
    setAnswersMap({});
    setCurrentIndex(0);

    try {
      const res = await callAiQuiz({
        topicTitle: src.title,
        sourceText: src.text,
        questionCount,
        difficulty,
        questionType,
        allowGeneralKnowledge: sourceMode === 'topic' && !manualNotes.trim(),
      });
      const qs = (res.quiz.questions || []).map((q, idx) => ({
        ...q,
        id: q.id || `q_${idx + 1}`,
      }));
      setActiveQuizTitle(res.quiz.quizTitle || `${src.title} Quiz`);
      setQuestions(qs);

      void logAiGeneration({
        studentId,
        contentType: 'quiz',
        sourceId: src.lessonId || src.subjectId || '',
        sourceTitle: src.title,
        generatedSummary: `${qs.length} ${difficulty} ${questionType} questions`,
        modelInformation: res.model,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setLoading(false);
    }
  };

  const evaluateAnswer = (q: QuizQuestion, userAnswer: string): boolean => {
    const u = userAnswer.trim().toLowerCase();
    const c = (q.correctAnswer || '').trim().toLowerCase();
    if (!u || !c) return false;
    if (q.questionType === 'Multiple Choice' || q.questionType === 'True or False') {
      return u === c;
    }
    // Identification / Short Answer flexible keyword/exact check
    if (u === c || u.includes(c) || c.includes(u)) {
      return u.length >= Math.min(3, c.length);
    }
    return false;
  };

  const handleSubmitQuiz = async () => {
    if (questions.length === 0) return;
    const src = resolveSource();
    const answerRecords: QuizAnswerRecord[] = questions.map((q) => {
      const userAnswer = answersMap[q.id] || '';
      return {
        questionId: q.id,
        userAnswer,
        isCorrect: evaluateAnswer(q, userAnswer),
      };
    });
    const score = answerRecords.filter((a) => a.isCorrect).length;
    const percentage = Math.round((score / questions.length) * 100);
    const attempt: QuizAttemptItem = {
      attemptId: makeSafeId('quiz_att'),
      studentId,
      subjectId: (src?.subjectId || '').slice(0, 128),
      lessonId: (src?.lessonId || '').slice(0, 128),
      quizId: makeSafeId('quiz'),
      topicTitle: (activeQuizTitle || src?.title || 'Quiz').slice(0, 220),
      difficulty,
      questionType,
      score,
      totalQuestions: questions.length,
      percentage,
      questionsSnapshot: questions.slice(0, 30),
      answers: answerRecords.slice(0, 30),
    };

    try {
      await saveQuizAttemptRecord(attempt);
      setSubmittedAttempt(attempt);
      onAttemptSaved(attempt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save quiz attempt.');
    }
  };

  const activeResult = viewingHistoryAttempt || submittedAttempt;
  const activeQuestion = questions[currentIndex];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">AI Quiz Generator</h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate quizzes grounded directly in your lessons, subjects, or uploaded materials, track scores, and review detailed explanations.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Quiz Builder & History */}
        <aside className="xl:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">Quiz Setup</h2>

            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              {(['lesson', 'subject', 'chapter', 'document', 'topic'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSourceMode(m)}
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md capitalize ${
                    sourceMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {sourceMode === 'lesson' && (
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
            )}

            {sourceMode === 'subject' && (
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.subjectId} value={s.subjectId}>
                    {s.subjectCode} · {s.subjectName}
                  </option>
                ))}
              </select>
            )}

            {sourceMode === 'chapter' && (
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
            )}

            {sourceMode === 'document' && (
              <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-indigo-400 text-xs text-slate-600">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>{extractingDoc ? 'Extracting...' : docTitle || 'Upload PDF / DOCX / TXT'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => void handleUploadDoc(e.target.files?.[0])}
                />
              </label>
            )}

            {sourceMode === 'topic' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={manualTopic}
                  onChange={(e) => setManualTopic(e.target.value)}
                  placeholder="Topic (e.g., De Morgan's Laws)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={3}
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Optional reference notes..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Questions</label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={questionCount}
                  onChange={(e) =>
                    setQuestionCount(Math.min(20, Math.max(3, Number(e.target.value) || 5)))
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Question Type
              </label>
              <select
                value={questionType}
                onChange={(e) =>
                  setQuestionType(
                    e.target.value as
                      | 'Multiple Choice'
                      | 'True or False'
                      | 'Identification'
                      | 'Short Answer'
                      | 'Mixed',
                  )
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value="Multiple Choice">Multiple Choice</option>
                <option value="True or False">True or False</option>
                <option value="Identification">Identification</option>
                <option value="Short Answer">Short Answer</option>
                <option value="Mixed">Mixed Types</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={practiceImmediateFeedback}
                onChange={(e) => setPracticeImmediateFeedback(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Practice mode (reveal explanation immediately)</span>
            </label>

            <button
              type="button"
              onClick={handleGenerateQuiz}
              disabled={loading || extractingDoc}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Generating Quiz...' : 'Generate Quiz'}
            </button>
          </div>

          {/* Quiz Attempt History */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
              <History className="w-4 h-4 text-slate-500" />
              <span>Previous Quiz Attempts ({quizAttempts.length})</span>
            </div>
            {quizAttempts.length === 0 ? (
              <p className="text-xs text-slate-500">Completed quiz scores appear here.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {quizAttempts.map((att) => (
                  <button
                    key={att.attemptId}
                    type="button"
                    onClick={() => {
                      setViewingHistoryAttempt(att);
                      setOnlyIncorrectReview(false);
                    }}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-blue-400 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {att.topicTitle}
                      </p>
                      <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0">
                        {att.score}/{att.totalQuestions} ({Math.round(att.percentage)}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {att.difficulty} · {att.questionType}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Active Quiz / Results Area */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          {error && (
            <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {activeResult ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {activeResult.difficulty} · {activeResult.questionType}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {activeResult.topicTitle}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {activeResult.score} / {activeResult.totalQuestions}
                  </p>
                  <p className="text-xs font-semibold text-blue-700 tabular-nums">
                    {Math.round(activeResult.percentage)}% Score
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyIncorrectReview}
                    onChange={(e) => setOnlyIncorrectReview(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Review Incorrect Answers Only
                </label>
                {viewingHistoryAttempt && (
                  <button
                    type="button"
                    onClick={() => setViewingHistoryAttempt(null)}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Back to Active Quiz
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {activeResult.questionsSnapshot.map((q, i) => {
                  const ans = activeResult.answers.find((a) => a.questionId === q.id);
                  const isRight = ans?.isCorrect ?? false;
                  if (onlyIncorrectReview && isRight) return null;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        isRight ? 'border-emerald-200 bg-emerald-50/40' : 'border-red-200 bg-red-50/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">
                          {i + 1}. {q.prompt}
                        </p>
                        {isRight ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            Correct
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0">
                            <XCircle className="w-4 h-4" />
                            Incorrect
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 mt-2">
                        <strong>Your Answer:</strong> {ans?.userAnswer || 'No answer provided'}
                      </p>
                      <p className="text-xs text-emerald-800 mt-1">
                        <strong>Correct Answer:</strong> {q.correctAnswer}
                      </p>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : questions.length === 0 ? (
            <div className="py-20 text-center max-w-md mx-auto">
              <HelpCircle className="w-9 h-9 text-indigo-500 mx-auto mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Configure and Generate Your Quiz
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Select a lesson, subject, or uploaded material on the left. Correct answers stay hidden until you submit unless Practice Mode is enabled.
              </p>
            </div>
          ) : (
            activeQuestion && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      Question {currentIndex + 1} of {questions.length} · {activeQuestion.questionType}
                    </p>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {activeQuizTitle}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {Object.keys(answersMap).length}/{questions.length} answered
                  </span>
                </div>

                <div className="space-y-4">
                  <p className="text-base font-semibold text-slate-900 leading-relaxed">
                    {activeQuestion.prompt}
                  </p>

                  {activeQuestion.options && activeQuestion.options.length > 0 ? (
                    <div className="space-y-2.5">
                      {activeQuestion.options.map((opt) => {
                        const selected = answersMap[activeQuestion.id] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswersMap((prev) => ({ ...prev, [activeQuestion.id]: opt }))
                            }
                            className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                              selected
                                ? 'bg-blue-50 border-blue-500 text-slate-900 font-medium'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={answersMap[activeQuestion.id] || ''}
                      onChange={(e) =>
                        setAnswersMap((prev) => ({
                          ...prev,
                          [activeQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder="Type your answer..."
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  )}

                  {practiceImmediateFeedback && answersMap[activeQuestion.id] && (
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                      <p>
                        <strong>Correct Answer:</strong> {activeQuestion.correctAnswer}
                      </p>
                      <p>{activeQuestion.explanation}</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {currentIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                      >
                        Next
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        Submit Quiz
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
}
