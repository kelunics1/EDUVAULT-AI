import { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { analyzeUploadedDocument } from '../lib/apiClient';
import { logAiGeneration } from '../lib/firestoreService';
import { isSafeHref } from '../lib/urlSafety';
import type {
  BookmarkItem,
  LearningResourceItem,
  SubjectItem,
} from '../types/eduVault';
import { MarkdownRenderer } from './MarkdownRenderer';

interface LearningResourcesViewProps {
  studentId: string;
  subjects: SubjectItem[];
  resources: LearningResourceItem[];
  bookmarks: BookmarkItem[];
  onToggleBookmark: (payload: Omit<BookmarkItem, 'bookmarkId' | 'studentId' | 'createdAt'>) => void;
  onSendToReviewer: (title: string, text: string) => void;
  onSendToQuiz: (title: string, text: string) => void;
  onSendToFlashcards: (title: string, text: string) => void;
}

export function LearningResourcesView({
  studentId,
  subjects,
  resources,
  bookmarks,
  onToggleBookmark,
  onSendToReviewer,
  onSendToQuiz,
  onSendToFlashcards,
}: LearningResourcesViewProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'analyzer'>('library');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // AI Document Analyzer state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docQuestion, setDocQuestion] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [docResult, setDocResult] = useState<{
    fileName: string;
    characterCount: number;
    chunkCount: number;
    truncated: boolean;
    extractedText: string;
    analysis: string;
  } | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      const matchesYear = yearFilter === 'all' || r.yearNumber === yearFilter;
      const matchesType = typeFilter === 'all' || r.resourceType === typeFilter;
      const matchesSearch =
        !q ||
        r.resourceName.toLowerCase().includes(q) ||
        r.resourceDescription.toLowerCase().includes(q);
      return matchesYear && matchesType && matchesSearch;
    });
  }, [resources, search, yearFilter, typeFilter]);

  const runDocumentAction = async (
    action: 'summarize' | 'explain_difficult' | 'extract_terms' | 'ask',
  ) => {
    if (!selectedFile) {
      setDocError('Please select a PDF, DOCX, or TXT file first.');
      return;
    }
    if (action === 'ask' && !docQuestion.trim()) {
      setDocError('Enter a question to ask about your uploaded document.');
      return;
    }
    setDocError(null);
    setAnalyzing(true);
    try {
      const res = await analyzeUploadedDocument(selectedFile, action, docQuestion);
      setDocResult({
        fileName: res.fileName,
        characterCount: res.characterCount,
        chunkCount: res.chunkCount,
        truncated: res.truncated,
        extractedText: res.extractedText,
        analysis: res.analysis || '',
      });
      void logAiGeneration({
        studentId,
        contentType: 'document_analysis',
        sourceTitle: res.fileName,
        generatedSummary: (res.analysis || '').slice(0, 400),
        modelInformation: res.model || 'gemini-4-hydrogen',
      });
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Learning Resources & AI Document Analyzer
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Access published PDFs, presentations, study guides, and videos—or upload your own PDF/DOCX/TXT document for real text extraction and Gemini analysis.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'library' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Resource Library
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analyzer')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'analyzer' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            AI Document Analyzer
          </button>
        </div>
      </div>

      {activeTab === 'library' ? (
        <div className="space-y-5">
          {/* Search & Filters */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resources, guides, presentations..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={yearFilter}
                onChange={(e) =>
                  setYearFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="all">All Academic Years</option>
                <option value={1}>Year 1</option>
                <option value={2}>Year 2</option>
                <option value={3}>Year 3</option>
                <option value={4}>Year 4</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="all">All Formats</option>
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="pptx">PPTX</option>
                <option value="txt">TXT</option>
                <option value="guide">Study Guide</option>
                <option value="reviewer">Reviewer</option>
                <option value="exercise">Exercise</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="link">External Link</option>
              </select>
            </div>
          </div>

          {/* Resource Cards */}
          {filteredResources.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No published learning resources matched your filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredResources.map((res) => {
                const sub = subjects.find((s) => s.subjectId === res.subjectId);
                const bookmarked = bookmarks.some(
                  (b) => b.contentType === 'resource' && b.contentId === res.resourceId,
                );
                return (
                  <div
                    key={res.resourceId}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 mb-1.5">
                        <span className="uppercase">
                          {res.resourceType} · Year {res.yearNumber} · {(res.fileSize / 1024).toFixed(1)} KB
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark({
                              contentType: 'resource',
                              contentId: res.resourceId,
                              title: res.resourceName,
                              subtitle: sub?.subjectName || `Year ${res.yearNumber}`,
                              yearNumber: res.yearNumber,
                            })
                          }
                          className={`p-1 rounded ${
                            bookmarked ? 'text-blue-600' : 'text-slate-400 hover:text-slate-700'
                          }`}
                          title="Bookmark resource"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {res.resourceName}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {sub?.subjectCode} {sub?.subjectName} · Uploaded by {res.uploadedByName}
                      </p>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {res.resourceDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {res.isSampleDemo ? 'Sample Demo Resource' : 'Official Material'}
                      </span>
                      {isSafeHref(res.fileUrl) ? (
                        <a
                          href={res.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline"
                        >
                          {res.resourceType === 'link' || res.resourceType === 'video' ? (
                            <>
                              Open Link <ExternalLink className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              Preview / Download <Download className="w-3.5 h-3.5" />
                            </>
                          )}
                        </a>
                      ) : (
                        <span className="text-slate-400 font-mono">Sample Placeholder Entry</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* AI Document Analyzer */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Upload Educational Document
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Supported formats: <strong>PDF, DOCX, TXT</strong> (up to 15 MB). Server extracts actual text before sending controlled chunks to Gemini.
            </p>

            <label className="flex flex-col items-center justify-center p-6 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-indigo-400 text-center">
              <Upload className="w-6 h-6 text-indigo-600 mb-2" />
              <span className="text-xs font-semibold text-slate-800">
                {selectedFile ? selectedFile.name : 'Choose PDF, DOCX, or TXT file'}
              </span>
              {selectedFile && (
                <span className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              )}
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] || null);
                  setDocResult(null);
                  setDocError(null);
                }}
              />
            </label>

            <div className="space-y-2">
              <button
                type="button"
                disabled={analyzing || !selectedFile}
                onClick={() => void runDocumentAction('summarize')}
                className="w-full py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {analyzing ? 'Processing Document...' : 'Summarize Document'}
              </button>
              <button
                type="button"
                disabled={analyzing || !selectedFile}
                onClick={() => void runDocumentAction('explain_difficult')}
                className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50"
              >
                Explain Difficult Sections
              </button>
              <button
                type="button"
                disabled={analyzing || !selectedFile}
                onClick={() => void runDocumentAction('extract_terms')}
                className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50"
              >
                Extract Important Terms
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Ask About This Document
              </label>
              <input
                type="text"
                value={docQuestion}
                onChange={(e) => setDocQuestion(e.target.value)}
                placeholder="Ask a specific question..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <button
                type="button"
                disabled={analyzing || !selectedFile || !docQuestion.trim()}
                onClick={() => void runDocumentAction('ask')}
                className="w-full py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 disabled:opacity-50"
              >
                Ask Question
              </button>
            </div>
          </aside>

          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            {docError && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {docError}
              </div>
            )}

            {!docResult ? (
              <div className="py-20 text-center max-w-md mx-auto">
                <FileText className="w-9 h-9 text-indigo-500 mx-auto mb-3" />
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Document Analysis Output
                </h2>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Upload a lecture handout, lab manual, or study PDF on the left and pick an analysis action. Empty or unreadable documents are rejected safely.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-mono text-emerald-700">
                      Extracted {docResult.characterCount.toLocaleString()} chars · {docResult.chunkCount} chunk(s)
                      {docResult.truncated ? ' (chunked excerpt analyzed)' : ''}
                    </p>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {docResult.fileName}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSendToReviewer(docResult.fileName, docResult.extractedText)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Reviewer
                    </button>
                    <button
                      type="button"
                      onClick={() => onSendToQuiz(docResult.fileName, docResult.extractedText)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Generate Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => onSendToFlashcards(docResult.fileName, docResult.extractedText)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Flashcards
                    </button>
                  </div>
                </div>

                <MarkdownRenderer content={docResult.analysis} />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
