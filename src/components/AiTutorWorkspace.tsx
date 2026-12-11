import { useEffect, useState } from 'react';
import { BookOpen, History, MessageSquare, Plus, Send, Sparkles, X } from 'lucide-react';
import { callAiTutor } from '../lib/apiClient';
import { logAiGeneration, makeSafeId, saveChatConversationRecord } from '../lib/firestoreService';
import type {
  AiChatConversationItem,
  ChatMessage,
  LessonItem,
  SubjectItem,
} from '../types/eduVault';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiTutorWorkspaceProps {
  studentId: string;
  lessons: LessonItem[];
  subjects: SubjectItem[];
  chatHistory: AiChatConversationItem[];
  initialLesson?: LessonItem | null;
  onChatSaved: (convo: AiChatConversationItem) => void;
}

const TUTOR_ACTIONS = [
  'Explain in Simple Words',
  'Give an Example',
  'Explain Step by Step',
  'Create a Real-World Application',
  'Compare Two Concepts',
  'Test My Understanding',
];

export function AiTutorWorkspace({
  studentId,
  lessons,
  subjects,
  chatHistory,
  initialLesson,
  onChatSaved,
}: AiTutorWorkspaceProps) {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson?.lessonId || '');
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLesson) {
      setSelectedLessonId(initialLesson.lessonId);
    }
  }, [initialLesson]);

  const attachedLesson = lessons.find((l) => l.lessonId === selectedLessonId) || null;
  const attachedSubject = attachedLesson
    ? subjects.find((s) => s.subjectId === attachedLesson.subjectId)
    : null;

  const startNewChat = () => {
    setActiveConvoId(null);
    setMessages([]);
    setError(null);
  };

  const loadConversation = (convo: AiChatConversationItem) => {
    setActiveConvoId(convo.conversationId);
    setMessages(convo.messages || []);
    setSelectedLessonId(convo.lessonId || '');
    setError(null);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await callAiTutor({
        message: trimmed,
        history: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        lessonContext: attachedLesson
          ? {
              lessonTitle: attachedLesson.lessonTitle,
              subjectName: attachedSubject?.subjectName,
              yearNumber: attachedLesson.yearNumber,
              learningObjectives: attachedLesson.learningObjectives,
              lessonContent: attachedLesson.lessonContent,
              examples: attachedLesson.examples,
            }
          : undefined,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toISOString(),
      };
      const completedMessages = [...nextMessages, assistantMsg];
      setMessages(completedMessages);

      const isUpdate = Boolean(activeConvoId);
      const conversationId = activeConvoId || makeSafeId('chat');
      const convoTitle = attachedLesson
        ? `${attachedLesson.lessonTitle}: ${trimmed.slice(0, 60)}`
        : trimmed.slice(0, 80);

      const convoPayload: AiChatConversationItem = {
        conversationId,
        studentId,
        conversationTitle: convoTitle,
        lessonId: attachedLesson?.lessonId || '',
        lessonTitle: attachedLesson?.lessonTitle || '',
        messages: completedMessages,
      };

      await saveChatConversationRecord(convoPayload, isUpdate);
      setActiveConvoId(conversationId);
      onChatSaved(convoPayload);

      if (!isUpdate) {
        void logAiGeneration({
          studentId,
          contentType: 'tutor',
          sourceId: attachedLesson?.lessonId || '',
          sourceTitle: attachedLesson?.lessonTitle || convoTitle,
          generatedSummary: response.reply.slice(0, 400),
          modelInformation: response.model,
        });
      }
    } catch (err) {
      setMessages(messages);
      setInput(trimmed);
      setError(err instanceof Error ? err.message : 'Unable to complete AI Tutor request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">EDUVAULT AI Tutor</h1>
          <p className="text-sm text-slate-600 mt-1">
            Ask conceptual questions, request step-by-step derivations, or attach any lesson for grounded tutoring.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewChat}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Conversation
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Chat History Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col max-h-[720px]">
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ask About This Lesson (Optional Context)
            </label>
            <div className="flex items-center gap-2">
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">General BS CpE Study (No Lesson Attached)</option>
                {lessons.map((l) => (
                  <option key={l.lessonId} value={l.lessonId}>
                    Y{l.yearNumber} · {l.lessonTitle}
                  </option>
                ))}
              </select>
              {selectedLessonId && (
                <button
                  type="button"
                  onClick={() => setSelectedLessonId('')}
                  className="p-2 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-lg"
                  title="Clear lesson context"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-3 border-t border-slate-200 mb-3">
            <History className="w-4 h-4 text-slate-500" />
            <span>Conversation History ({chatHistory.length})</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {chatHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Your saved tutor conversations will appear here automatically.
              </p>
            ) : (
              chatHistory.map((convo) => (
                <button
                  key={convo.conversationId}
                  type="button"
                  onClick={() => loadConversation(convo)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    activeConvoId === convo.conversationId
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <p className="text-xs font-semibold truncate">{convo.conversationTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    {convo.lessonTitle ? `Lesson: ${convo.lessonTitle}` : 'General Study'} ·{' '}
                    {convo.messages.length} msgs
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Main Chat Panel */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col h-[720px]">
          {/* Active Context Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {attachedLesson
                    ? `Context: ${attachedLesson.lessonTitle}`
                    : 'General BS Computer Engineering Tutor'}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {attachedLesson
                    ? `${attachedSubject?.subjectName || 'Subject'} · Year ${attachedLesson.yearNumber}`
                    : 'Attach a lesson on the left or ask any engineering question'}
                </p>
              </div>
            </div>
            {attachedLesson && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 shrink-0">
                <BookOpen className="w-3.5 h-3.5" />
                Lesson Grounded
              </span>
            )}
          </div>

          {/* Suggested Actions */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
            {TUTOR_ACTIONS.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => {
                  if (attachedLesson) {
                    void sendMessage(`${action} for "${attachedLesson.lessonTitle}".`);
                  } else {
                    setInput(`${action}: `);
                  }
                }}
                disabled={loading}
                className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-700 hover:border-indigo-400 hover:text-indigo-700 transition-colors"
              >
                {action}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <MessageSquare className="w-8 h-8 text-indigo-500 mb-3" />
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Ready to help you understand your coursework
                </h2>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Try asking: &ldquo;Can you explain Boolean Algebra in simple words and give me examples?&rdquo; or select a lesson to ground responses directly in your study material.
                </p>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-xl text-sm ${
                  m.role === 'user'
                    ? 'bg-slate-900 text-white ml-12'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 mr-8'
                }`}
              >
                {m.role === 'assistant' ? (
                  <MarkdownRenderer content={m.content} />
                ) : (
                  <p className="leading-relaxed">{m.content}</p>
                )}
              </div>
            ))}

            {loading && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 mr-8">
                EDUVAULT AI Tutor is composing a step-by-step explanation...
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-4 border-t border-slate-200 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question, request an example, or paste a problem to walk through..."
              className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Ask Tutor
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
