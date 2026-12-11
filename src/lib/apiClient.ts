import { auth } from './firebase';

async function getAuthHeaders(isJson = true): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to use this feature.');
  }
  const token = await user.getIdToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function callAiTutor(payload: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  lessonContext?: {
    lessonTitle: string;
    subjectName?: string;
    yearNumber?: number;
    learningObjectives?: string[];
    lessonContent: string;
    examples?: string;
  };
}): Promise<{ reply: string; model: string }> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/ai/tutor', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiResponse(res);
}

export async function callAiReviewer(payload: {
  sourceTitle: string;
  sourceText: string;
  reviewerType: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}): Promise<{ reviewer: import('../types/eduVault').GeneratedReviewerPayload; model: string }> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/ai/reviewer', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiResponse(res);
}

export async function callAiQuiz(payload: {
  topicTitle: string;
  sourceText: string;
  questionCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionType: string;
  allowGeneralKnowledge?: boolean;
}): Promise<{
  quiz: { quizTitle: string; questions: import('../types/eduVault').QuizQuestion[] };
  model: string;
}> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/ai/quiz', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiResponse(res);
}

export async function callAiFlashcards(payload: {
  topicTitle: string;
  sourceText: string;
  cardCount: number;
}): Promise<{
  deck: { deckTitle: string; cards: Array<{ id: string; front: string; back: string }> };
  model: string;
}> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/ai/flashcards', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return parseApiResponse(res);
}

export async function analyzeUploadedDocument(
  file: File,
  action: 'summarize' | 'explain_difficult' | 'extract_terms' | 'ask' | 'extract_only',
  question?: string,
): Promise<{
  fileName: string;
  characterCount: number;
  chunkCount: number;
  truncated: boolean;
  extractedText: string;
  analysis?: string;
  model?: string;
}> {
  const headers = await getAuthHeaders(false);
  const form = new FormData();
  form.append('document', file);
  form.append('action', action);
  if (question) {
    form.append('question', question);
  }
  const res = await fetch('/api/documents/analyze', {
    method: 'POST',
    headers,
    body: form,
  });
  return parseApiResponse(res);
}

export async function uploadResourceFile(file: File): Promise<{
  verified: boolean;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  resourceType: import('../types/eduVault').ResourceType;
}> {
  const headers = await getAuthHeaders(false);
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/resources/upload', {
    method: 'POST',
    headers,
    body: form,
  });
  return parseApiResponse(res);
}

export async function validateExternalUrl(url: string): Promise<{ valid: boolean; normalizedUrl: string }> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/resources/validate-url', {
    method: 'POST',
    headers,
    body: JSON.stringify({ url }),
  });
  return parseApiResponse(res);
}
