export type UserRole = 'student' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type LessonType = 'lecture' | 'lab' | 'problem_set' | 'reading';
export type ContentStatus = 'published' | 'draft' | 'pending_review';
export type ApprovalStatus = 'approved' | 'pending' | 'rejected';
export type ResourceType =
  | 'pdf'
  | 'docx'
  | 'pptx'
  | 'txt'
  | 'image'
  | 'video'
  | 'link'
  | 'guide'
  | 'reviewer'
  | 'exercise';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  academicProgram: string;
  selectedYear: number;
  profileImage?: string;
  accountStatus: AccountStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProgramItem {
  programId: string;
  programCode: string;
  programName: string;
  programDescription: string;
  status: 'active' | 'inactive';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AcademicYearItem {
  yearId: string;
  programId: string;
  yearNumber: number;
  yearTitle: string;
  subtitle: string;
  description: string;
  displayOrder: number;
  imageUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubjectItem {
  subjectId: string;
  programId: string;
  yearId: string;
  yearNumber: number;
  subjectCode: string;
  subjectName: string;
  description: string;
  objectives: string[];
  imageUrl?: string;
  isSampleDemo: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChapterItem {
  chapterId: string;
  subjectId: string;
  chapterTitle: string;
  chapterDescription: string;
  displayOrder: number;
  status: 'published' | 'draft';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonItem {
  lessonId: string;
  subjectId: string;
  chapterId: string;
  yearNumber: number;
  lessonType: LessonType;
  lessonTitle: string;
  lessonDescription: string;
  learningObjectives: string[];
  lessonContent: string;
  importantTerms: string[];
  examples: string;
  codeSnippet?: string;
  formulas?: string;
  practiceExercises: string[];
  references: string[];
  videoUrl?: string;
  diagramCaption?: string;
  displayOrder: number;
  isSampleDemo: boolean;
  status: ContentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningResourceItem {
  resourceId: string;
  subjectId: string;
  lessonId?: string;
  yearNumber: number;
  resourceName: string;
  resourceDescription: string;
  resourceType: ResourceType;
  fileUrl: string;
  fileName?: string;
  mimeType?: string;
  fileSize: number;
  uploadedBy: string;
  uploadedByName: string;
  approvalStatus: ApprovalStatus;
  isSampleDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentProgressItem {
  progressId: string;
  studentId: string;
  lessonId: string;
  subjectId: string;
  yearNumber: number;
  lessonTitle: string;
  subjectName: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  lastAccessed?: unknown;
  completedAt?: string;
  updatedAt?: unknown;
}

export interface QuizQuestion {
  id: string;
  questionType: 'Multiple Choice' | 'True or False' | 'Identification' | 'Short Answer';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
}

export interface QuizAttemptItem {
  attemptId: string;
  studentId: string;
  subjectId?: string;
  lessonId?: string;
  quizId: string;
  topicTitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionType: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  questionsSnapshot: QuizQuestion[];
  answers: QuizAnswerRecord[];
  completedAt?: unknown;
}

export interface GeneratedReviewerPayload {
  title: string;
  introduction: string;
  mainConcepts: Array<{ heading: string; detail: string }>;
  importantDefinitions: Array<{ term: string; definition: string }>;
  keyPoints: string[];
  explanations: string[];
  examples: string[];
  importantFormulas: string[];
  studyTips: string[];
  summary: string;
  sourceNote: string;
}

export interface SavedReviewerItem {
  reviewerId: string;
  studentId: string;
  title: string;
  sourceLesson: string;
  sourceLessonId?: string;
  reviewerType: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  generatedContent: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  status: 'unreviewed' | 'known' | 'needs_review';
}

export interface FlashcardSetItem {
  flashcardSetId: string;
  studentId: string;
  title: string;
  sourceLesson: string;
  sourceLessonId?: string;
  cards: FlashcardItem[];
  knownCount: number;
  needsReviewCount: number;
  reviewedTotal: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookmarkItem {
  bookmarkId: string;
  studentId: string;
  contentType: 'lesson' | 'subject' | 'resource' | 'reviewer' | 'flashcard_set';
  contentId: string;
  title: string;
  subtitle?: string;
  yearNumber?: number;
  createdAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AiChatConversationItem {
  conversationId: string;
  studentId: string;
  conversationTitle: string;
  lessonId?: string;
  lessonTitle?: string;
  messages: ChatMessage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppRoute =
  | 'dashboard'
  | 'explore-years'
  | 'course-library'
  | 'my-learning'
  | 'ai-tutor'
  | 'ai-reviewer'
  | 'ai-quiz'
  | 'flashcards'
  | 'learning-resources'
  | 'bookmarks'
  | 'progress-tracker'
  | 'settings'
  | 'admin-dashboard'
  | 'admin-programs'
  | 'admin-years'
  | 'admin-subjects'
  | 'admin-lessons'
  | 'admin-materials'
  | 'admin-users'
  | 'admin-review'
  | 'admin-analytics'
  | 'admin-settings';

export const FIELD_LIMITS = {
  fullName: 120,
  programName: 160,
  subjectCode: 32,
  subjectName: 160,
  lessonTitle: 200,
  lessonContent: 45000,
  resourceName: 200,
  reviewerContent: 45000,
  title: 220,
} as const;
