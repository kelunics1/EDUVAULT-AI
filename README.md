# EDUVAULT AI

**"Your College Learning Library. One Platform. Four Years of Learning."**

EDUVAULT AI is a full-stack, AI-assisted college learning management and educational resource platform built for **Bachelor of Science in Computer Engineering (BS CpE)** students and academic administrators. Every student can explore all four academic years freely (1st Year through 4th Year) without year-level locks, read structured lessons, track progress, upload documents for real text extraction, and study using server-side Google Gemini AI tools.

---

## Core Features

1. **Unrestricted Four-Year Curriculum Access**
   - 1st Year (Fundamentals & General Education), 2nd Year (Core Computer Engineering), 3rd Year (Advanced Computer Engineering), and 4th Year (Specialization & Capstone) are accessible to every student.
   - A student's selected academic year personalizes dashboard recommendations without restricting other years.

2. **Starter BS Computer Engineering Curriculum**
   - Includes 12 subjects and 36 lessons clearly marked as sample demonstration material, covering Programming Fundamentals, Introduction to Computing, Engineering Mathematics, Digital Logic Design, Data Structures & Algorithms, Object-Oriented Programming, Computer Architecture, Operating Systems, Database Systems, Microprocessors & Embedded Systems, Capstone Project & Research, and Engineering Design.

3. **Structured Lesson Reader & Study Companion**
   - Learning objectives, formatted explanations, important terms, mathematical formulas, readable code examples, worked examples, practice exercises, references, bookmarking, and manual completion tracking.
   - Slide-over **"Ask AI About This Lesson"** drawer with lesson-grounded Gemini context.

4. **Server-Side Google Gemini AI Study Suite** (`gemini-4-hydrogen`)
   - **EDUVAULT AI Tutor**: Contextual multi-turn tutoring with saved conversation history and quick prompts.
   - **AI Reviewer Generator**: Structured study reviewers from lessons, chapters, uploaded documents, or topics, with edit, save, bookmark, and print/PDF export.
   - **AI Quiz Generator**: Structured JSON quizzes (Multiple Choice, True or False, Identification, Short Answer, Mixed), scoring, incorrect-answer filtering, and attempt history.
   - **Flashcards Studio**: Interactive flip cards generated from lessons, reviewers, or documents, with shuffle, Known / Needs Review tracking, and persistent sets.
   - **AI Document Analyzer**: Real server-side text extraction for PDF (`pdfjs-dist`), DOCX (`mammoth`), and TXT files with chunked Gemini summarization, term extraction, difficult-section explanations, and document Q&A.

5. **Role-Based Administrator Console**
   - Role-separated administration views for managing programs, academic years, subjects, chapters, structured lessons, uploaded learning materials, user accounts, content approvals, live Firestore analytics, and system settings.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vite
- **Backend**: Node.js + Express (`server.ts` serving API routes and Vite/dist assets on port `3000`)
- **AI**: Google Gemini API (`@google/genai`, model `gemini-4-hydrogen`) executed exclusively on the server
- **Authentication & Database**: Firebase Authentication (Google Sign-In) & Cloud Firestore
- **Document Parsing & Upload Security**: `multer`, `pdfjs-dist`, `mammoth`, `jose` (Firebase ID token verification), `zod` (request validation)

---

## Prerequisites

- Node.js 22+
- A provisioned Firebase project with **Google Sign-In** enabled and Cloud Firestore configured (`/firebase-applet-config.json`)
- A valid Google Gemini API key configured as the `GEMINI_API_KEY` environment secret

---

## Installation & Configuration

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables** (`.env` or AI Studio Secrets panel):
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   APP_URL="http://localhost:3000"
   ```
   > Never place `GEMINI_API_KEY` in any `VITE_*` variable or client source file. All Gemini requests route through authenticated `/api/*` endpoints on `server.ts`.

3. **Firebase Configuration**:
   - Ensure `/firebase-applet-config.json` contains your project credentials (`projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`).
   - Deploy `firestore.rules` to your Firestore database and verify rules syntax with:
     ```bash
     npx eslint firestore.rules
     ```

---

## Running the Application

- **Development Mode** (Express API + Vite middleware on port 3000):
  ```bash
  npm run dev
  ```
- **Production Build & Start**:
  ```bash
  npm run build
  npm start
  ```

---

## First-Time Administrator Setup

1. Sign in with Google on the EDUVAULT AI welcome screen.
2. The bootstrapped administrator email receives the `admin` role automatically and gains access to the **Administration** navigation section.
3. Click **Publish Sample Curriculum to Firestore** on the Dashboard (or **Initialize / Reset Sample BS CpE Data** inside **Admin Dashboard**) to persist the starter BS Computer Engineering curriculum into Cloud Firestore.
4. Use **Manage Subjects**, **Manage Lessons**, and **Manage Learning Materials** to customize or expand the curriculum.

---

## Academic Scope Disclaimer

EDUVAULT AI is designed as an independent study aid and curriculum resource library. AI-generated reviewers, explanations, quizzes, and flashcards supplement—and do not replace—licensed instructors, accredited university syllabi, or official classroom evaluation.
