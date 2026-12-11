# EDUVAULT AI — Gemini AI Features & Architecture

All generative AI capabilities in **EDUVAULT AI** run exclusively on the Node.js Express backend (`/server.ts`) using the official **`@google/genai`** TypeScript SDK and the **`gemini-4-hydrogen`** model.

---

## 1. Security & Request Flow

1. **No Client API Keys**: `GEMINI_API_KEY` is read solely on the server via `process.env.GEMINI_API_KEY`. No Gemini credentials or `@google/genai` imports exist anywhere inside `src/`.
2. **Authenticated Access**: Every `/api/ai/*` and `/api/documents/analyze` endpoint validates a Firebase ID token (`Authorization: Bearer <jwt>`) against Google's remote JWKS via `jose`.
3. **Request Validation**: All request bodies are validated with `zod` before invoking Gemini.
4. **Transparent Error Handling**: Quota limits (`429`), invalid keys (`403`), or missing environment secrets (`503`) return structured error responses directly to the UI—never masked with fake or simulated responses.

---

## 2. Implemented AI Capabilities

### A. EDUVAULT AI Tutor (`POST /api/ai/tutor`)
- **Where Used**: Slide-over **"Ask AI About This Lesson"** drawer in `LessonViewer.tsx` and the full **AI Tutor** workspace (`AiTutorWorkspace.tsx`).
- **Behavior**:
  - Uses a dedicated pedagogical system instruction tuned for BS Computer Engineering education.
  - Accepts optional attached lesson context (title, subject, year, learning objectives, lesson content, and worked examples).
  - Supports 6 quick-action study prompts (*Explain in Simple Words*, *Give an Example*, *Explain Step by Step*, *Create a Real-World Application*, *Compare Two Concepts*, *Test My Understanding*) and multi-turn chat persistence in `aiChatHistory`.
  - Explicitly distinguishes lesson source facts from supplemental explanations.

### B. AI Reviewer Generator (`POST /api/ai/reviewer`)
- **Where Used**: `AiReviewerStudio.tsx` and contextual launches from `LessonViewer.tsx` and Document Analyzer.
- **Output Schema**: Enforced structured JSON (`responseMimeType: 'application/json'`, `responseSchema` via `Type.OBJECT`) producing:
  - `title`, `introduction`, `mainConcepts`, `importantDefinitions`, `keyPoints`, `explanations`, `examples`, `importantFormulas`, `studyTips`, `summary`, and `sourceNote`.
- **Formats & Levels**: Supports `Quick Reviewer`, `Detailed Reviewer`, `Exam Reviewer`, `Chapter Summary`, and `Key Concepts and Definitions` across `Beginner`, `Intermediate`, and `Advanced` difficulty tiers.
- **Student Actions**: Edit markdown output, save to `savedReviewers`, bookmark, export/print via `@media print`, or convert directly into quizzes or flashcards.

### C. AI Quiz Generator (`POST /api/ai/quiz`)
- **Where Used**: `AiQuizStudio.tsx` and launches from subjects, lessons, reviewers, and documents.
- **Output Schema**: Enforced structured JSON producing question arrays supporting `Multiple Choice`, `True or False`, `Identification`, `Short Answer`, or `Mixed`.
- **Pedagogical Safeguards**:
  - Answers stay hidden until submission unless the student explicitly enables Practice Mode.
  - Graded results store full question snapshots and student responses in `quizAttempts` and support **Review Incorrect Answers Only** with per-question explanations.

### D. Flashcard Generator (`POST /api/ai/flashcards`)
- **Where Used**: `FlashcardsStudio.tsx`
- **Output Schema**: Enforced structured JSON generating 4–30 active-recall question/answer pairs (`front`, `back`).
- **Study Loop**: Interactive 3D flip cards, deck shuffling, per-card **Known** / **Needs Review** marking, and saved set persistence in `flashcardSets`.

### E. Real Document Extraction & AI Analysis (`POST /api/documents/analyze`)
- **Where Used**: `LearningResourcesView.tsx` (AI Document Analyzer tab) and file-input modes in Reviewer, Quiz, and Flashcards studios.
- **Real Text Extraction Pipeline**:
  - **PDF (`.pdf`)**: Extracted page-by-page using `pdfjs-dist` (`pdfjs-dist/legacy/build/pdf.mjs`).
  - **Word (`.docx`)**: Extracted using `mammoth.extractRawText`.
  - **Plain Text (`.txt`)**: Decoded as UTF-8.
  - Empty, corrupted, or image-only scanned PDFs with unreadable text fail cleanly with a clear user message rather than fabricating analysis.
- **Prompt Injection Defense**: Extracted text is split into bounded character chunks (`max ~28,000` chars) and wrapped inside `<untrusted_document_data>` delimiters with instructions treating document text purely as reference data.
- **Actions**: `extract_only`, `summarize`, `explain_difficult`, `extract_terms`, and `ask` (question answering grounded in the uploaded file).

---

## 3. Known Limitations & Responsible Use

- AI outputs assist independent comprehension and practice; they do not substitute for verified laboratory hardware datasheets, official instructor grading, or accredited syllabi.
- Very large textbooks (>15 MB or tens of thousands of words) are analyzed via bounded text chunks (`truncated: true` indicated in the UI) to preserve latency and context budget.
