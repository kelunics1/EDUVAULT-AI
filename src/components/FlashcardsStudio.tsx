import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Layers,
  RotateCw,
  Save,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { analyzeUploadedDocument, callAiFlashcards } from '../lib/apiClient';
import {
  deleteFlashcardSetRecord,
  logAiGeneration,
  makeSafeId,
  saveFlashcardSetRecord,
} from '../lib/firestoreService';
import type {
  FlashcardItem,
  FlashcardSetItem,
  LessonItem,
  SavedReviewerItem,
} from '../types/eduVault';

interface FlashcardsStudioProps {
  studentId: string;
  lessons: LessonItem[];
  savedReviewers: SavedReviewerItem[];
  flashcardSets: FlashcardSetItem[];
  initialLesson?: LessonItem | null;
  initialCustomSource?: { title: string; text: string; lessonId?: string } | null;
  initialFlashcardSetId?: string | null;
  onDeckSaved: (deck: FlashcardSetItem) => void;
  onDeckDeleted: (id: string) => void;
  onBookmarkDeck: (deck: FlashcardSetItem) => void;
}

export function FlashcardsStudio({
  studentId,
  lessons,
  savedReviewers,
  flashcardSets,
  initialLesson,
  initialCustomSource,
  initialFlashcardSetId,
  onDeckSaved,
  onDeckDeleted,
  onBookmarkDeck,
}: FlashcardsStudioProps) {
  const [sourceMode, setSourceMode] = useState<'lesson' | 'reviewer' | 'document' | 'topic'>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState(
    initialLesson?.lessonId || lessons[0]?.lessonId || '',
  );
  const [selectedReviewerId, setSelectedReviewerId] = useState(
    savedReviewers[0]?.reviewerId || '',
  );
  const [docTitle, setDocTitle] = useState('');
  const [docText, setDocText] = useState('');
  const [manualTopic, setManualTopic] = useState('');
  const [cardCount, setCardCount] = useState(10);

  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [deckTitle, setDeckTitle] = useState('');
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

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
      setDocText(initialCustomSource.text);
    }
  }, [initialCustomSource]);

  useEffect(() => {
    if (initialFlashcardSetId) {
      const target = flashcardSets.find((f) => f.flashcardSetId === initialFlashcardSetId);
      if (target) {
        setActiveSetId(target.flashcardSetId);
        setDeckTitle(target.title);
        setCards(target.cards);
        setCurrentIndex(0);
        setFlipped(false);
        setStatusMsg(`Loaded "${target.title}".`);
      }
    }
  }, [initialFlashcardSetId, flashcardSets]);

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

  const resolveSource = (): { title: string; text: string; lessonId?: string } | null => {
    if (sourceMode === 'lesson') {
      const l = lessons.find((x) => x.lessonId === selectedLessonId);
      if (!l) return null;
      return {
        title: l.lessonTitle,
        text: `${l.lessonDescription}\n${l.lessonContent}\n${l.importantTerms.join(', ')}\n${l.examples}`,
        lessonId: l.lessonId,
      };
    }
    if (sourceMode === 'reviewer') {
      const r = savedReviewers.find((x) => x.reviewerId === selectedReviewerId);
      if (!r) return null;
      return { title: r.title, text: r.generatedContent, lessonId: r.sourceLessonId };
    }
    if (sourceMode === 'document') {
      if (!docText.trim()) return null;
      return { title: docTitle || 'Uploaded Document', text: docText };
    }
    if (!manualTopic.trim()) return null;
    return {
      title: manualTopic.trim(),
      text: docText.trim() || `Computer Engineering topic: ${manualTopic.trim()}`,
    };
  };

  const handleGenerate = async () => {
    setError(null);
    setStatusMsg(null);
    const src = resolveSource();
    if (!src || src.text.trim().length < 10) {
      setError('Select a lesson, reviewer, extracted document, or topic first.');
      return;
    }

    setLoading(true);
    try {
      const res = await callAiFlashcards({
        topicTitle: src.title,
        sourceText: src.text,
        cardCount,
      });
      const mapped: FlashcardItem[] = (res.deck.cards || []).map((c, idx) => ({
        id: c.id || `fc_${idx + 1}`,
        front: c.front,
        back: c.back,
        status: 'unreviewed',
      }));
      setActiveSetId(null);
      setDeckTitle(res.deck.deckTitle || `${src.title} Flashcards`);
      setCards(mapped);
      setCurrentIndex(0);
      setFlipped(false);

      void logAiGeneration({
        studentId,
        contentType: 'flashcards',
        sourceId: src.lessonId || '',
        sourceTitle: src.title,
        generatedSummary: `${mapped.length} flashcards`,
        modelInformation: res.model,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate flashcards.');
    } finally {
      setLoading(false);
    }
  };

  const updateCardStatus = (status: 'known' | 'needs_review') => {
    if (!cards[currentIndex]) return;
    const next = cards.map((c, idx) => (idx === currentIndex ? { ...c, status } : c));
    setCards(next);
    if (currentIndex < next.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  const shuffleDeck = () => {
    if (cards.length <= 1) return;
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleSaveSet = async () => {
    if (cards.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const src = resolveSource();
      const setId = activeSetId || makeSafeId('fcset');
      const isUpdate = Boolean(activeSetId);
      const knownCount = cards.filter((c) => c.status === 'known').length;
      const needsReviewCount = cards.filter((c) => c.status === 'needs_review').length;

      const payload: FlashcardSetItem = {
        flashcardSetId: setId,
        studentId,
        title: (deckTitle || 'Flashcard Deck').slice(0, 220),
        sourceLesson: src?.title || 'Study Deck',
        sourceLessonId: src?.lessonId || '',
        cards,
        knownCount,
        needsReviewCount,
        reviewedTotal: knownCount + needsReviewCount,
      };
      await saveFlashcardSetRecord(payload, isUpdate);
      setActiveSetId(setId);
      onDeckSaved(payload);
      setStatusMsg('Flashcard set saved to your account.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save flashcard set.');
    } finally {
      setSaving(false);
    }
  };

  const knownCount = cards.filter((c) => c.status === 'known').length;
  const needsReviewCount = cards.filter((c) => c.status === 'needs_review').length;
  const unreviewedCount = cards.filter((c) => c.status === 'unreviewed').length;
  const activeCard = cards[currentIndex];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Flashcards Study Studio</h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate active-recall flashcards from lessons, reviewers, or documents, track mastery, and revisit saved decks.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <aside className="xl:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Generate Flashcard Deck
            </h2>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['lesson', 'reviewer', 'document', 'topic'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSourceMode(m)}
                  className={`py-1.5 text-xs font-medium rounded-md capitalize ${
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

            {sourceMode === 'reviewer' && (
              <select
                value={selectedReviewerId}
                onChange={(e) => setSelectedReviewerId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {savedReviewers.length === 0 ? (
                  <option value="">No saved reviewers yet</option>
                ) : (
                  savedReviewers.map((r) => (
                    <option key={r.reviewerId} value={r.reviewerId}>
                      {r.title}
                    </option>
                  ))
                )}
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
              <input
                type="text"
                value={manualTopic}
                onChange={(e) => setManualTopic(e.target.value)}
                placeholder="Enter topic (e.g., CPU Memory Hierarchy)"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Number of Cards
              </label>
              <input
                type="number"
                min={4}
                max={30}
                value={cardCount}
                onChange={(e) => setCardCount(Math.min(30, Math.max(4, Number(e.target.value) || 8)))}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || extractingDoc}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Generating Cards...' : 'Generate Flashcards'}
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
              Saved Flashcard Sets ({flashcardSets.length})
            </h2>
            {flashcardSets.length === 0 ? (
              <p className="text-xs text-slate-500">Saved decks appear here for spaced study.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {flashcardSets.map((fc) => (
                  <div
                    key={fc.flashcardSetId}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                      activeSetId === fc.flashcardSetId
                        ? 'bg-indigo-50 border-indigo-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSetId(fc.flashcardSetId);
                        setDeckTitle(fc.title);
                        setCards(fc.cards);
                        setCurrentIndex(0);
                        setFlipped(false);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-xs font-semibold text-slate-900 truncate">{fc.title}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {fc.cards.length} cards · {fc.knownCount} known
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookmarkDeck(fc)}
                      className="p-1.5 text-slate-500 hover:text-blue-600"
                      title="Bookmark flashcard set"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setError(null);
                        try {
                          await deleteFlashcardSetRecord(fc.flashcardSetId);
                          onDeckDeleted(fc.flashcardSetId);
                          if (activeSetId === fc.flashcardSetId) {
                            setActiveSetId(null);
                            setCards([]);
                            setDeckTitle('');
                          }
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Unable to delete flashcard set.');
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                      title="Delete set"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Interactive Card Stage */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {statusMsg}
            </div>
          )}

          {cards.length === 0 ? (
            <div className="py-20 text-center max-w-md mx-auto">
              <Layers className="w-9 h-9 text-indigo-500 mx-auto mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                No Active Flashcard Deck
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Generate flashcards from any lesson, saved reviewer, or uploaded document—or load one of your saved sets.
              </p>
            </div>
          ) : (
            activeCard && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">{deckTitle}</h2>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 font-mono tabular-nums">
                      <span>Card {currentIndex + 1}/{cards.length}</span>
                      <span>·</span>
                      <span className="text-slate-600">{unreviewedCount} Not Reviewed</span>
                      <span>·</span>
                      <span className="text-emerald-700">{knownCount} Known</span>
                      <span>·</span>
                      <span className="text-amber-700">{needsReviewCount} Needs Review</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={shuffleDeck}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Shuffle
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveSet}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {saving ? 'Saving...' : 'Save Flashcard Set'}
                    </button>
                  </div>
                </div>

                {/* Flip Card Container */}
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="w-full perspective-1000 block text-left"
                >
                  <div
                    className={`relative w-full min-h-[260px] transition-transform duration-300 preserve-3d ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden blueprint-grid-light border border-slate-300 rounded-xl p-8 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                        <span>FRONT · QUESTION / CONCEPT</span>
                        <span className="inline-flex items-center gap-1 text-blue-600">
                          <RotateCw className="w-3.5 h-3.5" />
                          Click to Flip
                        </span>
                      </div>
                      <p className="font-display text-xl font-semibold text-slate-900 text-center my-auto px-4">
                        {activeCard.front}
                      </p>
                      <span className="text-xs font-mono text-slate-500 capitalize">
                        Status: {activeCard.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 text-white border border-slate-800 rounded-xl p-8 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs font-mono text-blue-300">
                        <span>BACK · EXPLANATION / ANSWER</span>
                        <span className="inline-flex items-center gap-1">
                          <RotateCw className="w-3.5 h-3.5" />
                          Click to Flip
                        </span>
                      </div>
                      <p className="text-base text-slate-100 text-center leading-relaxed my-auto px-4">
                        {activeCard.back}
                      </p>
                      <span className="text-xs font-mono text-slate-400">
                        Mark Known or Needs Review below
                      </span>
                    </div>
                  </div>
                </button>

                {/* Study Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => {
                        setCurrentIndex((i) => Math.max(0, i - 1));
                        setFlipped(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Previous Card
                    </button>
                    <button
                      type="button"
                      disabled={currentIndex >= cards.length - 1}
                      onClick={() => {
                        setCurrentIndex((i) => Math.min(cards.length - 1, i + 1));
                        setFlipped(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-40"
                    >
                      Next Card
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCardStatus('needs_review')}
                      className="px-4 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
                    >
                      Mark as Needs Review
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCardStatus('known')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark as Known
                    </button>
                  </div>
                </div>
              </>
            )
          )}
        </section>
      </div>
    </div>
  );
}
