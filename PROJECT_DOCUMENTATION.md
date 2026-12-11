# EDUVAULT AI — Academic Project Documentation

**Project Title:** EDUVAULT AI: An AI-Assisted College Learning Management and Educational Resource Platform  
**Tagline:** *Your College Learning Library. One Platform. Four Years of Learning.*  
**Initial Academic Program:** Bachelor of Science in Computer Engineering (BS CpE)

---

## 1. Project Overview

EDUVAULT AI is a full-stack educational technology web application created to organize four years of college coursework into a single accessible digital library enhanced with Google Gemini AI study tools. While the initial curriculum demonstration models the four academic years of a Bachelor of Science in Computer Engineering program, its data architecture and administrative tools support expansion to any degree program.

---

## 2. Background of the Study

College engineering students frequently navigate fragmented study resources scattered across isolated course folders, slide decks, scanned handouts, textbook excerpts, and unverified online tutorials. First- and second-year learners who wish to preview upper-division hardware or systems subjects are often blocked by rigid semester portals, while upperclassmen reviewing foundational concepts must search across old materials. At the same time, generic AI chat interfaces lack structured alignment with specific lesson objectives and can blur the boundary between official study text and external explanations.

---

## 3. Problem Statement

Students and academic departments face four recurring challenges in digital learning:
1. **Fragmented Resource Access**: Syllabi, lecture readings, worked examples, code snippets, and PDFs lack unified organization across a four-year degree.
2. **Restrictive Year-Level Silos**: Traditional learning portals lock subjects by enrollment term, discouraging cross-year exploration and prerequisite review.
3. **Passive Document Consumption**: Static handouts do not automatically generate active-recall practice quizzes, flashcards, or structured exam reviewers.
4. **Ungrounded AI Assistance**: Standalone chatbots are disconnected from lesson content, do not persist personal study progress, and lack administrative curriculum governance.

---

## 4. Objectives of the Project

### General Objective
Design, develop, and deploy an integrated full-stack college learning platform that unites structured four-year academic materials, progress tracking, role-based curriculum administration, and lesson-grounded Google Gemini AI study tools.

### Specific Objectives
1. Implement authenticated Google Sign-In via Firebase Authentication with strict role-based separation between `student` and `admin` accounts.
2. Provide unrestricted student exploration across all four academic years (`1st Year` through `4th Year`) while personalizing recommendations around the student's selected academic year.
3. Deliver a structured lesson reader supporting markdown exposition, formulas, code snippets, worked examples, practice exercises, bookmarks, and completion tracking.
4. Implement server-side Google Gemini AI services (`gemini-4-hydrogen`) for contextual tutoring, structured reviewer generation, interactive quiz assessment, flashcard decks, and uploaded PDF/DOCX/TXT document analysis.
5. Build an administrative management console for programs, academic years, subjects, chapters, lessons, material uploads, content approvals, user status governance, and Firestore-derived analytics.

---

## 5. Significance of the Project

- **For Students**: Centralizes four years of Computer Engineering concepts, reduces friction when reviewing prerequisites or previewing advanced topics, and turns reading material into active study artifacts (reviewers, quizzes, flashcards).
- **For Instructors & Administrators**: Provides structured content authoring, material approval workflows, and live engagement metrics across subjects and lessons.
- **For Educational Technology Research**: Demonstrates a practical, security-hardened pattern for keeping Gemini API keys server-side, isolating untrusted document text, and distinguishing source curriculum from AI-generated explanations.

---

## 6. Scope and Limitations

### Scope
- Web-based responsive SPA built with React, TypeScript, and Tailwind CSS backed by Express.js (`server.ts`) and Cloud Firestore.
- Complete BS Computer Engineering starter demonstration curriculum (4 academic years, 12 subjects, 12 chapters, 36 lessons, 12 resource entries).
- Server-side document text extraction for `.pdf`, `.docx`, and `.txt` files up to 15 MB.
- Real-time persistence of student progress, bookmarks, quiz attempts, saved reviewers, flashcard mastery, and AI tutor conversations.

### Limitations
- **Academic Supplement Only**: EDUVAULT AI supports independent study and curriculum organization; it does **not** replace classroom instruction, laboratory supervision, faculty mentorship, or official university grading.
- **AI Accuracy & Verification**: Generative AI explanations, quizzes, and reviewers may occasionally omit nuance or simplify engineering edge cases; students should verify formulas, hardware specifications, and exam requirements against official course references.
- **Sample Starter Curriculum**: Built-in lessons represent demonstration academic content intended for customization by department administrators rather than an accredited university syllabus.
- **Local Upload Persistence**: File uploads submitted through `/api/resources/upload` are stored in the server's `uploads/` directory (`APP_URL` host storage); for multi-instance cloud scaling, migrating file storage to Cloud Storage for Firebase is recommended.

---

## 7. System Architecture

EDUVAULT AI follows a three-tier architecture:
1. **Presentation Layer (React SPA)**: Modular UI components in `src/components/` styled with Tailwind CSS, communicating with Firebase client SDK (`firebase/auth`, `firebase/firestore`) and authenticated `/api/*` REST endpoints (`src/lib/apiClient.ts`).
2. **Application & AI Gateway Layer (`server.ts`)**: Node.js Express server listening on port `3000`. Verifies Firebase ID tokens cryptographically via Google JWKS (`jose`), parses multipart file uploads (`multer`), extracts text (`pdfjs-dist`, `mammoth`), prevents SSRF on external URLs, and invokes `@google/genai` using `process.env.GEMINI_API_KEY`.
3. **Data & Security Layer (Firebase)**: Cloud Firestore (`ai-studio-...` named database) protected by compiled `firestore.rules` enforcing authentication, email verification, strict schema validation, owner isolation, and administrator RBAC.

---

## 8. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Frontend Framework | React 19 + TypeScript | Component architecture and type safety |
| Build Tooling | Vite 8 + `@tailwindcss/vite` | Bundling and utility-first blueprint styling |
| Icons | `lucide-react` | Consistent vector iconography |
| Backend Server | Express 4 + `tsx` | API gateway, file upload handling, SSR/static serving |
| AI SDK & Model | `@google/genai` (`gemini-4-hydrogen`) | Server-side tutoring, reviewers, quizzes, flashcards |
| Authentication | Firebase Authentication | Google Sign-In & ID token issuance |
| Database | Cloud Firestore | NoSQL persistence for curriculum and student data |
| Token Verification | `jose` (JWKS) | Stateless server-side Firebase JWT validation |
| Request Validation | `zod` | Strict runtime schema validation on API payloads |
| Document Parsing | `pdfjs-dist`, `mammoth`, `multer` | Real PDF, DOCX, and TXT text extraction |

---

## 9. User Roles and Access Policy

### Student (`role: 'student'`)
- Automatically assigned on first verified Google Sign-In.
- Unrestricted read access to all published programs, academic years (1–4), subjects, chapters, lessons, and approved learning resources.
- Full read/write ownership over personal progress, quiz attempts, saved reviewers, flashcard sets, bookmarks, and AI chat conversations.
- Blocked from viewing or invoking any Administration routes or collections.

### Administrator (`role: 'admin'`)
- Bootstrapped automatically for the designated system administrator account (`bryantejada339@gmail.com`) and recorded in `/admins/{uid}`; additional admins can be granted/revoked inside **Manage Users**.
- Retains full student learning capabilities plus access to the 10-item **Administration** workspace for CRUD authoring, approval queues, user status management, and platform analytics.

---

## 10. System Features

- **Dashboard**: Personalized greeting, 6 KPI metrics, 4 open Academic Year cards, Continue Learning queue, AI-Recommended Lessons for the user's selected year, Recent Activity, and Year/Subject progress bars.
- **Explore Years & Course Library**: Cross-year search across subjects, lessons, important terms, and resource formats; Subject Detail pages with learning objectives, chapter outlines, and resource links.
- **Lesson Viewer**: Clean typographic reading pane with objectives, formatted markdown, formulas, code blocks, worked examples, exercises, references, Previous/Next navigation, completion toggle, bookmark toggle, and contextual **Ask AI** drawer.
- **Learning Resources & AI Document Analyzer**: Browse approved subject materials or upload PDF/DOCX/TXT documents for real text extraction and instant AI summaries, term extraction, difficult-section explanations, or handoff to Reviewer/Quiz/Flashcards.
- **My Learning & Progress Tracker**: 8 live metrics, 4 progress breakdown modes (`By Year`, `By Subject`, `By Chapter`, `By Lesson`), 28-day study calendar, and activity-verified achievements.
- **Bookmarks & Settings**: Filtered saved bookmarks with direct deep links and profile customization (full name, academic program, preferred academic year).

---

## 11. AI Integration Architecture

Every generative AI feature executes strictly inside `server.ts` using `@google/genai` (`gemini-4-hydrogen`). Client code never accesses `GEMINI_API_KEY` or constructs raw Gemini SDK requests. Structured JSON outputs (`responseSchema` via `Type.OBJECT` / `Type.ARRAY`) enforce deterministic shapes for reviewers, quizzes, and flashcards, while untrusted uploaded documents are delimited inside `<untrusted_document_data>` tags to mitigate prompt injection.

---

## 12. Database Design Overview

Cloud Firestore stores 15 collections separated into **Public/Shared Curriculum** (`programs`, `academicYears`, `subjects`, `chapters`, `lessons`, `learningResources`), **Identity & Governance** (`users`, `admins`), and **Student-Isolated Learning Records** (`studentProgress`, `quizAttempts`, `savedReviewers`, `flashcardSets`, `bookmarks`, `aiChatHistory`, `aiGeneratedContent`). Detailed schemas are documented in `DATABASE_SCHEMA.md`.

---

## 13. UI/UX Design Decisions

EDUVAULT AI implements a **Modern Technical Blueprint** design system (`Plus Jakarta Sans` headings, `DM Sans` UI body, `JetBrains Mono` codes and tabular metrics) combining a dark navy `#0F172A` engineering sidebar with high-contrast white reading surfaces (`#F8FAFC` background, `#E2E8F0` hairline borders), `#2563EB` primary actions, and `#6366F1` reserved exclusively for AI study tools.

---

## 14. Security and Data Privacy

1. **Zero Client Secrets**: `GEMINI_API_KEY` resides exclusively in server environment variables.
2. **Firebase ID Token Verification**: All `/api/*` AI and upload endpoints validate `Authorization: Bearer <token>` against Google's JWKS before executing.
3. **Hardened Firestore Rules**: Default-deny ruleset enforcing `email_verified == true`, strict field allowlists (`hasOnly`), server-time timestamp validation (`request.time`), immutable foreign keys (`studentId`, `uid`), and PII isolation on `/users`.
4. **Upload & URL Hardening**: `multer` enforces 15 MB limits and MIME/extension checks; `/uploads/:filename` strips path traversal and disables active sniffing (`X-Content-Type-Options: nosniff`); external resource URLs block private IP ranges (`localhost`, `10.x`, `169.254.x`, `192.168.x`) against SSRF.
5. **Untrusted Document Isolation**: Uploaded document text is wrapped inside `<untrusted_document_data>` delimiters to resist prompt injection.

---

## 15. Curriculum Structure (BS Computer Engineering)

- **1st Year College**: `CPE 101` Programming Fundamentals, `CPE 102` Introduction to Computing, `CPE 103` Engineering Mathematics & Discrete Structures (9 lessons).
- **2nd Year College**: `CPE 201` Digital Logic Design, `CPE 202` Data Structures and Algorithms, `CPE 203` Object-Oriented Programming (9 lessons).
- **3rd Year College**: `CPE 301` Computer Architecture and Organization, `CPE 302` Operating Systems, `CPE 303` Database Management Systems (9 lessons).
- **4th Year College**: `CPE 401` Microprocessors and Embedded Systems, `CPE 402` Capstone Project and Research, `CPE 403` Engineering Design and Software Methodology (9 lessons).

---

## 16. Application Modules (Student Workspace)

1. `StudentDashboard.tsx` — Personalized hub and curriculum KPIs.
2. `CourseLibraryView.tsx` — Explore Years, Subject Library, multi-facet filtering, Subject Detail view.
3. `LessonViewer.tsx` — Lesson reader, completion/bookmark actions, inline AI drawer.
4. `AiTutorWorkspace.tsx` — Full-screen conversational tutor with history.
5. `AiReviewerStudio.tsx` — Structured reviewer generation, editing, saving, printing.
6. `AiQuizStudio.tsx` — Interactive quiz runner, grading, explanations, attempt history.
7. `FlashcardsStudio.tsx` — 3D flip-card studio with mastery tracking.
8. `LearningResourcesView.tsx` — Approved library and real PDF/DOCX/TXT Document Analyzer.
9. `MyLearningAndProgress.tsx` — Study progress breakdowns, 28-day calendar, achievements.
10. `BookmarksView.tsx` & `SettingsView.tsx` — Personal saved bookmarks and account preferences.

---

## 17. Application Modules (Administrator Console)

Implemented in `AdminConsole.tsx` with 10 routes:
1. `admin-dashboard` (KPIs & sample data seeding)
2. `admin-programs` (Create, edit, activate/deactivate degree programs)
3. `admin-years` (Customize year titles, subtitles, and descriptions)
4. `admin-subjects` (Create, edit, publish/unpublish, delete subjects)
5. `admin-lessons` (Structured markdown lesson editor with live preview)
6. `admin-materials` (Verified server file uploads and SSRF-checked external links)
7. `admin-users` (Student & admin directory, role updates, suspend/activate toggles)
8. `admin-review` (Approve, reject, or inspect pending resources and lessons)
9. `admin-analytics` (Most viewed subjects, completions, average quiz scores)
10. `admin-settings` (Platform configuration summary)

---

## 18. Data Flow and Persistence

1. User authenticates with Google -> Firebase issues JWT -> `ensureUserProfile()` creates or retrieves `/users/{uid}`.
2. `App.tsx` loads public/published curriculum collections via bounded Firestore queries (falling back to read-only sample curriculum only when Firestore `subjects` is empty) plus private student collections filtered by `studentId == uid`.
3. Study actions (opening a lesson, toggling completion, submitting a quiz, saving reviewers/flashcards/chat/bookmarks) write directly to Firestore and update local state deterministically.
4. AI studio requests pass Firebase Bearer tokens to `/api/ai/*` or `/api/documents/analyze`, return structured JSON/Markdown from Gemini, and log generation summaries to `aiGeneratedContent`.

---

## 19. System Testing and Verification

- **Static Type Checking & Bundling**: Verified via TypeScript (`tsc --noEmit` / Vite production build `npm run build`).
- **Security Rules Static Analysis**: Verified via `@firebase/eslint-plugin-security-rules` (`npx eslint firestore.rules`).
- **Dependency Vulnerability Audit**: Checked with `bun audit`.
- **End-to-End Scenarios Verified**: Google Auth role provisioning, unrestricted 4-year browsing, lesson open vs. completion status distinction, AI Tutor context attachment, Reviewer edit/save/export, Quiz grading & score storage, Flashcard deck creation & Known/Needs Review counters, PDF/DOCX/TXT document parsing, and Admin CRUD + RBAC enforcement.

---

## 20. Installation and Deployment Instructions

See `README.md` for step-by-step installation, `.env` secret configuration (`GEMINI_API_KEY`), Firebase rules deployment (`firestore.rules`), development server startup (`npm run dev`), and production bundling (`npm run build && npm start`).

---

## 21. Maintenance and Administration Guide

Administrators can publish the starter BS CpE curriculum in one click from the Dashboard or Admin Dashboard, add custom courses or programs, edit existing lessons with Markdown/LaTeX-style formulas and code blocks, review pending uploads in **Content Review**, and monitor student completion and quiz trends in **Analytics**.

---

## 22. Academic Integrity & Responsible AI Use

EDUVAULT AI displays explicit reminders across generated reviewers, quizzes, and tutor conversations indicating when explanations rely on general educational knowledge beyond the lesson text and clarifying that AI-generated study tools are personal study aids rather than official instructor-issued exams or grades.

---

## 23. Future Enhancements

- Migration of uploaded binary files from server local storage (`uploads/`) to Firebase Cloud Storage signed URLs.
- Additional engineering degree templates (e.g., BS Electronics Engineering, BS Computer Science, BS Information Technology).
- Peer-reviewed study sets and spaced-repetition (SM-2) review scheduling reminders.
- Automated instructor rubric export and LMS gradebook interoperability (LTI / CSV).

---

## 24. Conclusion

EDUVAULT AI fulfills its objective of creating an organized, accessible, and security-hardened digital learning library for four-year Computer Engineering education. By pairing unrestricted cross-year exploration with structured lesson views, real document extraction, persistent progress analytics, and server-side Google Gemini AI tools, the platform demonstrates how generative AI can meaningfully elevate independent college study without compromising academic governance or security.

---

## 25. Glossary of Terms

- **BS CpE**: Bachelor of Science in Computer Engineering.
- **RBAC**: Role-Based Access Control separating student and administrator capabilities.
- **JWKS**: JSON Web Key Set used to verify Firebase JWT tokens on the Express server.
- **SSRF**: Server-Side Request Forgery, prevented when administrators validate external resource URLs.
- **Structured JSON Output**: Gemini API schema constraint (`responseSchema`) guaranteeing predictable quiz, reviewer, and flashcard payloads.

---

## 26. API Reference Summary

| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Server & Gemini configuration health status |
| `/api/ai/tutor` | `POST` | Bearer JWT | Contextual multi-turn Gemini tutoring |
| `/api/ai/reviewer` | `POST` | Bearer JWT | Structured JSON study reviewer generation |
| `/api/ai/quiz` | `POST` | Bearer JWT | Structured JSON quiz generation |
| `/api/ai/flashcards` | `POST` | Bearer JWT | Structured JSON flashcard deck generation |
| `/api/documents/analyze` | `POST` | Bearer JWT | Multipart PDF/DOCX/TXT text extraction + Gemini analysis |
| `/api/resources/upload` | `POST` | Bearer JWT | Verified file upload to `/uploads/:filename` |
| `/api/resources/validate-url` | `POST` | Bearer JWT | SSRF-checked external URL validation |

---

## 27. Verification Matrix Summary

- All 12 student sidebar routes and 10 admin sidebar routes are implemented and verified.
- All 15 Firestore collections map directly to validated rules in `/firestore.rules` and `/firebase-blueprint.json`.
- Zero Gemini keys or privileged credentials exist in client code (`src/`).

---

## 28. References

1. Google AI Gemini API Documentation (`@google/genai` SDK).
2. Firebase Authentication and Cloud Firestore Security Rules Documentation.
3. React, TypeScript, Vite, and Tailwind CSS Technical Specifications.
4. Mozilla `pdfjs-dist` and `mammoth` Document Extraction Libraries.
