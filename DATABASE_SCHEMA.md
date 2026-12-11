# EDUVAULT AI — Firestore Database Schema

EDUVAULT AI uses **Cloud Firestore** with 15 top-level collections defined in `/firebase-blueprint.json` and enforced by `/firestore.rules`.

---

## 1. Identity & Role Collections

### `users/{userId}`
Stores registered student and administrator profiles. PII (`email`, `fullName`) is readable only by the document owner or verified administrators.
- `uid` (string, 1–128 chars): Firebase Auth UID (matches document ID)
- `fullName` (string, 1–120 chars)
- `email` (string, email)
- `role` (`'student' | 'admin'`): Student by default; bootstrapped admin or admin-assigned
- `academicProgram` (string, e.g., `'Bachelor of Science in Computer Engineering'`)
- `selectedYear` (int, `1..4`): Personalizes recommendations without restricting year access
- `profileImage` (string, optional URL)
- `accountStatus` (`'active' | 'suspended'`)
- `createdAt`, `updatedAt` (Firestore server timestamps)

### `admins/{userId}`
Authoritative lookup registry used by `firestore.rules` (`isAdmin()`) to verify administrative privileges without circular lookups on `/users`.
- `uid` (string)
- `email` (string)
- `grantedBy` (string, `'bootstrap'` or granting admin UID)
- `createdAt` (timestamp)

---

## 2. Shared Curriculum Collections

All published curriculum records are readable by any signed-in student across all four academic years; writes require `isAdmin()`.

### `programs/{programId}`
- `programId`, `programCode` (`'BS-CpE'`), `programName`, `programDescription`, `status` (`'active' | 'inactive'`), `createdAt`, `updatedAt`.

### `academicYears/{yearId}`
- `yearId`, `programId` (FK -> `programs`), `yearNumber` (`1..4`), `yearTitle`, `subtitle`, `description`, `displayOrder`, `imageUrl`, `createdAt`, `updatedAt`.

### `subjects/{subjectId}`
- `subjectId`, `programId`, `yearId` (FK -> `academicYears`), `yearNumber` (`1..4`), `subjectCode`, `subjectName`, `description`, `objectives` (`string[]`), `imageUrl`, `isSampleDemo` (`boolean`), `status` (`'published' | 'draft'`), `displayOrder`, `createdAt`, `updatedAt`.

### `chapters/{chapterId}`
- `chapterId`, `subjectId` (FK -> `subjects`), `chapterTitle`, `chapterDescription`, `displayOrder`, `status` (`'published' | 'draft'`), `createdAt`, `updatedAt`.

### `lessons/{lessonId}`
- `lessonId`, `subjectId`, `chapterId`, `yearNumber` (`1..4`), `lessonType` (`'lecture' | 'lab' | 'problem_set' | 'reading'`), `lessonTitle`, `lessonDescription`, `learningObjectives` (`string[]`), `lessonContent` (`<= 45,000` chars), `importantTerms` (`string[]`), `examples`, `codeSnippet`, `formulas`, `practiceExercises` (`string[]`), `references` (`string[]`), `videoUrl`, `diagramCaption`, `displayOrder`, `isSampleDemo` (`boolean`), `status` (`'published' | 'draft' | 'pending_review'`), `createdAt`, `updatedAt`.

### `learningResources/{resourceId}`
- `resourceId`, `subjectId`, `lessonId` (optional), `yearNumber`, `resourceName`, `resourceDescription`, `resourceType` (`'pdf' | 'docx' | 'pptx' | 'txt' | 'image' | 'video' | 'link' | 'guide' | 'reviewer' | 'exercise'`), `fileUrl`, `fileName`, `mimeType`, `fileSize` (int bytes), `uploadedBy` (UID), `uploadedByName`, `approvalStatus` (`'approved' | 'pending' | 'rejected'`), `isSampleDemo` (`boolean`), `createdAt`, `updatedAt`.
- **Query Constraint**: Student clients query `where('approvalStatus', '==', 'approved')`; admins query unfiltered.

---

## 3. Student-Isolated Learning Collections

Every record below includes `studentId` verified against `request.auth.uid` on creation and immutable across updates.

### `studentProgress/{progressId}`
- `progressId` (`{uid}_{lessonId}`), `studentId`, `lessonId`, `subjectId`, `yearNumber`, `lessonTitle`, `subjectName`, `completionStatus` (`'not_started' | 'in_progress' | 'completed'`), `progressPercentage` (`0..100`), `lastAccessed` (timestamp), `completedAt` (ISO string, optional), `updatedAt` (timestamp).

### `quizAttempts/{attemptId}`
- Immutable after creation (`allow update: if false`).
- `attemptId`, `studentId`, `subjectId`, `lessonId`, `quizId`, `topicTitle`, `difficulty` (`'Easy' | 'Medium' | 'Hard'`), `questionType`, `score`, `totalQuestions`, `percentage`, `questionsSnapshot` (`QuizQuestion[]`), `answers` (`QuizAnswerRecord[]`), `completedAt` (timestamp).

### `savedReviewers/{reviewerId}`
- `reviewerId`, `studentId`, `title`, `sourceLesson`, `sourceLessonId`, `reviewerType`, `difficulty` (`'Beginner' | 'Intermediate' | 'Advanced'`), `generatedContent`, `createdAt`, `updatedAt`.

### `flashcardSets/{flashcardSetId}`
- `flashcardSetId`, `studentId`, `title`, `sourceLesson`, `sourceLessonId`, `cards` (`{ id, front, back, status }[]`), `knownCount`, `needsReviewCount`, `reviewedTotal`, `createdAt`, `updatedAt`.

### `bookmarks/{bookmarkId}`
- Immutable after creation (`allow update: if false`); toggled via create/delete.
- `bookmarkId`, `studentId`, `contentType` (`'lesson' | 'subject' | 'resource' | 'reviewer' | 'flashcard_set'`), `contentId`, `title`, `subtitle`, `yearNumber`, `createdAt`.

### `aiChatHistory/{conversationId}`
- `conversationId`, `studentId`, `conversationTitle`, `lessonId`, `lessonTitle`, `messages` (`{ id, role, content, timestamp }[]`), `createdAt`, `updatedAt`.

### `aiGeneratedContent/{contentId}`
- Audit log of AI invocations (`allow update: if false`).
- `contentId`, `studentId`, `contentType` (`'tutor' | 'reviewer' | 'quiz' | 'flashcards' | 'document_analysis'`), `sourceId`, `sourceTitle`, `generatedSummary`, `modelInformation`, `createdAt`.

---

## 4. Security Rules Enforcement Summary

- **Default Deny**: Root match blocks all reads and writes unless explicitly matched.
- **Email Verification**: Account creation and mutations require `request.auth.token.email_verified == true`.
- **Field Allowlisting & Type Bounds**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)` alongside string length and numeric range bounds.
- **Server-Time Timestamps**: Writes validate `createdAt == request.time` / `updatedAt == request.time`.
- **Privilege Escalation Prevention**: Students updating `/users/{uid}` may modify only `fullName`, `academicProgram`, `selectedYear`, `profileImage`, and `updatedAt`—never `role` or `accountStatus`.
