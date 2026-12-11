import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEMO_ACADEMIC_YEARS,
  DEMO_CHAPTERS,
  DEMO_LESSONS,
  DEMO_PROGRAMS,
  DEMO_RESOURCES,
  DEMO_SUBJECTS,
} from '../data/demoCurriculum';
import type {
  AcademicYearItem,
  AiChatConversationItem,
  BookmarkItem,
  ChapterItem,
  FlashcardSetItem,
  LearningResourceItem,
  LessonItem,
  ProgramItem,
  QuizAttemptItem,
  SavedReviewerItem,
  StudentProgressItem,
  SubjectItem,
  UserProfile,
} from '../types/eduVault';

const BOOTSTRAPPED_ADMIN_EMAIL = 'bryantejada339@gmail.com';

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export async function ensureUserProfile(firebaseUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const email = (firebaseUser.email || '').toLowerCase();
  const isBootstrapAdmin = email === BOOTSTRAPPED_ADMIN_EMAIL && firebaseUser.emailVerified;

  try {
    const rawPhoto = firebaseUser.photoURL || '';
    const safePhoto = /^(https?:\/\/|\/)/.test(rawPhoto) ? rawPhoto.slice(0, 500) : '';

    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      // Ensure bootstrapped admin also has /admins/{uid} record and admin role
      if (isBootstrapAdmin || existing.role === 'admin') {
        const adminRef = doc(db, 'admins', firebaseUser.uid);
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists() && isBootstrapAdmin) {
          await setDoc(adminRef, {
            uid: firebaseUser.uid,
            email,
            grantedBy: 'bootstrap',
            createdAt: serverTimestamp(),
          });
        }
        if (isBootstrapAdmin && existing.role !== 'admin') {
          await updateDoc(userRef, {
            role: 'admin',
            updatedAt: serverTimestamp(),
          });
          return { ...existing, role: 'admin' };
        }
      }
      return existing;
    }

    const newProfile: UserProfile = {
      uid: firebaseUser.uid,
      fullName: (firebaseUser.displayName || email.split('@')[0] || 'Student').slice(0, 120),
      email: email.slice(0, 200),
      role: isBootstrapAdmin ? 'admin' : 'student',
      academicProgram: 'Bachelor of Science in Computer Engineering',
      selectedYear: 1,
      profileImage: safePhoto,
      accountStatus: 'active',
    };

    await setDoc(userRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (isBootstrapAdmin) {
      await setDoc(doc(db, 'admins', firebaseUser.uid), {
        uid: firebaseUser.uid,
        email,
        grantedBy: 'bootstrap',
        createdAt: serverTimestamp(),
      });
    }

    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Partial<Pick<UserProfile, 'fullName' | 'academicProgram' | 'selectedYear' | 'profileImage'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// --- Curriculum Loaders (bounded queries aligned with Firestore security rules) ---
export async function fetchCurriculumBundle(isAdmin: boolean): Promise<{
  programs: ProgramItem[];
  academicYears: AcademicYearItem[];
  subjects: SubjectItem[];
  chapters: ChapterItem[];
  lessons: LessonItem[];
  resources: LearningResourceItem[];
}> {
  try {
    const programsQ = isAdmin
      ? query(collection(db, 'programs'), limit(20))
      : query(collection(db, 'programs'), where('status', '==', 'active'), limit(20));

    const yearsQ = query(collection(db, 'academicYears'), where('yearNumber', '>=', 1), limit(20));

    const subjectsQ = isAdmin
      ? query(collection(db, 'subjects'), limit(100))
      : query(collection(db, 'subjects'), where('status', '==', 'published'), limit(100));

    const chaptersQ = isAdmin
      ? query(collection(db, 'chapters'), limit(150))
      : query(collection(db, 'chapters'), where('status', '==', 'published'), limit(150));

    const lessonsQ = isAdmin
      ? query(collection(db, 'lessons'), limit(250))
      : query(collection(db, 'lessons'), where('status', '==', 'published'), limit(250));

    const resourcesQ = isAdmin
      ? query(collection(db, 'learningResources'), limit(200))
      : query(collection(db, 'learningResources'), where('approvalStatus', '==', 'approved'), limit(200));

    const [pSnap, ySnap, sSnap, cSnap, lSnap, rSnap] = await Promise.all([
      getDocs(programsQ),
      getDocs(yearsQ),
      getDocs(subjectsQ),
      getDocs(chaptersQ),
      getDocs(lessonsQ),
      getDocs(resourcesQ),
    ]);

    const programs = pSnap.docs.map((d) => d.data() as ProgramItem);
    const academicYears = (ySnap.docs.map((d) => d.data() as AcademicYearItem)).sort(
      (a, b) => a.displayOrder - b.displayOrder,
    );
    const subjects = (sSnap.docs.map((d) => d.data() as SubjectItem)).sort(
      (a, b) => a.yearNumber - b.yearNumber || a.displayOrder - b.displayOrder,
    );
    const chapters = (cSnap.docs.map((d) => d.data() as ChapterItem)).sort(
      (a, b) => a.displayOrder - b.displayOrder,
    );
    const lessons = (lSnap.docs.map((d) => d.data() as LessonItem)).sort(
      (a, b) => a.yearNumber - b.yearNumber || a.displayOrder - b.displayOrder,
    );
    const resources = rSnap.docs.map((d) => d.data() as LearningResourceItem);

    return { programs, academicYears, subjects, chapters, lessons, resources };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'curriculum');
  }
}

async function commitBatchedWrites(
  writes: Array<{ ref: ReturnType<typeof doc>; data: Record<string, unknown> }>,
): Promise<void> {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < writes.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    for (const item of writes.slice(i, i + CHUNK_SIZE)) {
      batch.set(item.ref, item.data);
    }
    await batch.commit();
  }
}

export async function seedDemoCurriculum(adminUid: string, adminName: string): Promise<void> {
  try {
    // Load existing docs so re-seeding preserves immutable createdAt & uploadedBy fields
    const [pSnap, ySnap, sSnap, cSnap, lSnap, rSnap] = await Promise.all([
      getDocs(query(collection(db, 'programs'), limit(50))),
      getDocs(query(collection(db, 'academicYears'), limit(50))),
      getDocs(query(collection(db, 'subjects'), limit(150))),
      getDocs(query(collection(db, 'chapters'), limit(200))),
      getDocs(query(collection(db, 'lessons'), limit(300))),
      getDocs(query(collection(db, 'learningResources'), limit(250))),
    ]);

    const existingPrograms = new Map(pSnap.docs.map((d) => [d.id, d.data()]));
    const existingYears = new Map(ySnap.docs.map((d) => [d.id, d.data()]));
    const existingSubjects = new Map(sSnap.docs.map((d) => [d.id, d.data()]));
    const existingChapters = new Map(cSnap.docs.map((d) => [d.id, d.data()]));
    const existingLessons = new Map(lSnap.docs.map((d) => [d.id, d.data()]));
    const existingResources = new Map(rSnap.docs.map((d) => [d.id, d.data()]));

    // Tier 1: Programs (must be committed before academicYears exists() checks)
    await commitBatchedWrites(
      DEMO_PROGRAMS.map((prog) => {
        const prev = existingPrograms.get(prog.programId);
        return {
          ref: doc(db, 'programs', prog.programId),
          data: {
            ...prog,
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
    );

    // Tier 2: Academic Years (must be committed before subjects exists() checks)
    await commitBatchedWrites(
      DEMO_ACADEMIC_YEARS.map((yr) => {
        const prev = existingYears.get(yr.yearId);
        return {
          ref: doc(db, 'academicYears', yr.yearId),
          data: {
            ...yr,
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
    );

    // Tier 3: Subjects (must be committed before chapters & lessons exists() checks)
    await commitBatchedWrites(
      DEMO_SUBJECTS.map((sub) => {
        const prev = existingSubjects.get(sub.subjectId);
        return {
          ref: doc(db, 'subjects', sub.subjectId),
          data: {
            ...sub,
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
    );

    // Tier 4: Chapters
    await commitBatchedWrites(
      DEMO_CHAPTERS.map((chap) => {
        const prev = existingChapters.get(chap.chapterId);
        return {
          ref: doc(db, 'chapters', chap.chapterId),
          data: {
            ...chap,
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
    );

    // Tier 5: Lessons & Learning Resources
    await commitBatchedWrites([
      ...DEMO_LESSONS.map((les) => {
        const prev = existingLessons.get(les.lessonId);
        return {
          ref: doc(db, 'lessons', les.lessonId),
          data: {
            ...les,
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
      ...DEMO_RESOURCES.map((resItem) => {
        const prev = existingResources.get(resItem.resourceId);
        return {
          ref: doc(db, 'learningResources', resItem.resourceId),
          data: {
            ...resItem,
            uploadedBy: typeof prev?.uploadedBy === 'string' ? prev.uploadedBy : adminUid,
            uploadedByName:
              typeof prev?.uploadedByName === 'string'
                ? prev.uploadedByName
                : (adminName || 'EDUVAULT Sample Library').slice(0, 120),
            createdAt: prev?.createdAt ?? serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        };
      }),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedDemoCurriculum');
  }
}

// --- Student Private Data ---
export async function fetchStudentWorkspaceData(studentId: string): Promise<{
  progress: StudentProgressItem[];
  quizAttempts: QuizAttemptItem[];
  savedReviewers: SavedReviewerItem[];
  flashcardSets: FlashcardSetItem[];
  bookmarks: BookmarkItem[];
  chatHistory: AiChatConversationItem[];
}> {
  try {
    const [progSnap, quizSnap, revSnap, fcSnap, bmSnap, chatSnap] = await Promise.all([
      getDocs(query(collection(db, 'studentProgress'), where('studentId', '==', studentId), limit(200))),
      getDocs(query(collection(db, 'quizAttempts'), where('studentId', '==', studentId), limit(100))),
      getDocs(query(collection(db, 'savedReviewers'), where('studentId', '==', studentId), limit(100))),
      getDocs(query(collection(db, 'flashcardSets'), where('studentId', '==', studentId), limit(100))),
      getDocs(query(collection(db, 'bookmarks'), where('studentId', '==', studentId), limit(150))),
      getDocs(query(collection(db, 'aiChatHistory'), where('studentId', '==', studentId), limit(50))),
    ]);

    return {
      progress: progSnap.docs.map((d) => d.data() as StudentProgressItem),
      quizAttempts: quizSnap.docs.map((d) => d.data() as QuizAttemptItem),
      savedReviewers: revSnap.docs.map((d) => d.data() as SavedReviewerItem),
      flashcardSets: fcSnap.docs.map((d) => d.data() as FlashcardSetItem),
      bookmarks: bmSnap.docs.map((d) => d.data() as BookmarkItem),
      chatHistory: chatSnap.docs.map((d) => d.data() as AiChatConversationItem),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentWorkspace');
  }
}

export async function recordLessonOpened(
  studentId: string,
  lesson: LessonItem,
  subjectName: string,
  existing?: StudentProgressItem,
): Promise<StudentProgressItem> {
  const progressId = existing?.progressId || `${studentId}_${lesson.lessonId}`.slice(0, 128);
  const ref = doc(db, 'studentProgress', progressId);
  try {
    if (existing) {
      const nextStatus = existing.completionStatus === 'completed' ? 'completed' : 'in_progress';
      const nextPct = existing.completionStatus === 'completed' ? 100 : Math.max(existing.progressPercentage, 35);
      await updateDoc(ref, {
        completionStatus: nextStatus,
        progressPercentage: nextPct,
        lessonTitle: lesson.lessonTitle.slice(0, 200),
        subjectName: subjectName.slice(0, 160),
        lastAccessed: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        ...existing,
        completionStatus: nextStatus,
        progressPercentage: nextPct,
      };
    } else {
      const created: StudentProgressItem = {
        progressId,
        studentId,
        lessonId: lesson.lessonId,
        subjectId: lesson.subjectId,
        yearNumber: lesson.yearNumber,
        lessonTitle: lesson.lessonTitle.slice(0, 200),
        subjectName: subjectName.slice(0, 160),
        completionStatus: 'in_progress',
        progressPercentage: 35,
      };
      await setDoc(ref, {
        ...created,
        lastAccessed: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return created;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `studentProgress/${progressId}`);
  }
}

export async function toggleLessonCompletion(
  studentId: string,
  lesson: LessonItem,
  subjectName: string,
  completed: boolean,
  existing?: StudentProgressItem,
): Promise<StudentProgressItem> {
  const progressId = existing?.progressId || `${studentId}_${lesson.lessonId}`.slice(0, 128);
  const ref = doc(db, 'studentProgress', progressId);
  const completedAtIso = completed ? new Date().toISOString() : '';
  const nextStatus = completed ? 'completed' : 'in_progress';
  const nextPct = completed ? 100 : 50;

  try {
    if (existing) {
      await updateDoc(ref, {
        completionStatus: nextStatus,
        progressPercentage: nextPct,
        completedAt: completedAtIso,
        lastAccessed: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        progressId,
        studentId,
        lessonId: lesson.lessonId,
        subjectId: lesson.subjectId,
        yearNumber: lesson.yearNumber,
        lessonTitle: lesson.lessonTitle.slice(0, 200),
        subjectName: subjectName.slice(0, 160),
        completionStatus: nextStatus,
        progressPercentage: nextPct,
        completedAt: completedAtIso,
        lastAccessed: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      progressId,
      studentId,
      lessonId: lesson.lessonId,
      subjectId: lesson.subjectId,
      yearNumber: lesson.yearNumber,
      lessonTitle: lesson.lessonTitle,
      subjectName,
      completionStatus: nextStatus,
      progressPercentage: nextPct,
      completedAt: completedAtIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `studentProgress/${progressId}`);
  }
}

export async function toggleBookmarkItem(
  studentId: string,
  payload: Omit<BookmarkItem, 'bookmarkId' | 'studentId' | 'createdAt'>,
  existing?: BookmarkItem,
): Promise<{ added: boolean; bookmark?: BookmarkItem }> {
  try {
    if (existing) {
      await deleteDoc(doc(db, 'bookmarks', existing.bookmarkId));
      return { added: false };
    }
    const bookmarkId = `${studentId}_${payload.contentType}_${payload.contentId}`.slice(0, 128);
    const item: BookmarkItem = {
      bookmarkId,
      studentId,
      contentType: payload.contentType,
      contentId: payload.contentId,
      title: payload.title.slice(0, 220),
      subtitle: (payload.subtitle || '').slice(0, 220),
      ...(payload.yearNumber ? { yearNumber: payload.yearNumber } : {}),
    };
    await setDoc(doc(db, 'bookmarks', bookmarkId), {
      ...item,
      createdAt: serverTimestamp(),
    });
    return { added: true, bookmark: item };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'bookmarks');
  }
}

export async function saveQuizAttemptRecord(
  attempt: Omit<QuizAttemptItem, 'completedAt'>,
): Promise<void> {
  try {
    await setDoc(doc(db, 'quizAttempts', attempt.attemptId), {
      ...attempt,
      completedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quizAttempts/${attempt.attemptId}`);
  }
}

export async function saveReviewerRecord(
  reviewer: Omit<SavedReviewerItem, 'createdAt' | 'updatedAt'>,
  isUpdate = false,
): Promise<void> {
  try {
    const ref = doc(db, 'savedReviewers', reviewer.reviewerId);
    if (isUpdate) {
      await updateDoc(ref, {
        title: reviewer.title.slice(0, 220),
        generatedContent: reviewer.generatedContent.slice(0, 45000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...reviewer,
        title: reviewer.title.slice(0, 220),
        sourceLesson: reviewer.sourceLesson.slice(0, 220),
        sourceLessonId: (reviewer.sourceLessonId || '').slice(0, 128),
        reviewerType: reviewer.reviewerType.slice(0, 80),
        generatedContent: reviewer.generatedContent.slice(0, 45000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `savedReviewers/${reviewer.reviewerId}`);
  }
}

export async function deleteReviewerRecord(reviewerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'savedReviewers', reviewerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `savedReviewers/${reviewerId}`);
  }
}

export async function saveFlashcardSetRecord(
  deck: Omit<FlashcardSetItem, 'createdAt' | 'updatedAt'>,
  isUpdate = false,
): Promise<void> {
  const safeCards = deck.cards.slice(0, 60);
  try {
    const ref = doc(db, 'flashcardSets', deck.flashcardSetId);
    if (isUpdate) {
      await updateDoc(ref, {
        title: deck.title.slice(0, 220),
        cards: safeCards,
        knownCount: Math.min(60, Math.max(0, deck.knownCount)),
        needsReviewCount: Math.min(60, Math.max(0, deck.needsReviewCount)),
        reviewedTotal: Math.min(10000, Math.max(0, deck.reviewedTotal)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...deck,
        title: deck.title.slice(0, 220),
        sourceLesson: deck.sourceLesson.slice(0, 220),
        sourceLessonId: (deck.sourceLessonId || '').slice(0, 128),
        cards: safeCards,
        knownCount: Math.min(60, Math.max(0, deck.knownCount)),
        needsReviewCount: Math.min(60, Math.max(0, deck.needsReviewCount)),
        reviewedTotal: Math.min(10000, Math.max(0, deck.reviewedTotal)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `flashcardSets/${deck.flashcardSetId}`);
  }
}

export async function deleteFlashcardSetRecord(flashcardSetId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'flashcardSets', flashcardSetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `flashcardSets/${flashcardSetId}`);
  }
}

export async function saveChatConversationRecord(
  convo: Omit<AiChatConversationItem, 'createdAt' | 'updatedAt'>,
  isUpdate = false,
): Promise<void> {
  try {
    const ref = doc(db, 'aiChatHistory', convo.conversationId);
    if (isUpdate) {
      await updateDoc(ref, {
        conversationTitle: convo.conversationTitle.slice(0, 200),
        messages: convo.messages.slice(-100),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...convo,
        conversationTitle: convo.conversationTitle.slice(0, 200),
        lessonId: (convo.lessonId || '').slice(0, 128),
        lessonTitle: (convo.lessonTitle || '').slice(0, 200),
        messages: convo.messages.slice(-100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `aiChatHistory/${convo.conversationId}`);
  }
}

export async function logAiGeneration(entry: {
  studentId: string;
  contentType: 'tutor' | 'reviewer' | 'quiz' | 'flashcards' | 'document_analysis';
  sourceId?: string;
  sourceTitle: string;
  generatedSummary?: string;
  modelInformation: string;
}): Promise<void> {
  const contentId = makeSafeId('ai');
  try {
    await setDoc(doc(db, 'aiGeneratedContent', contentId), {
      contentId,
      studentId: entry.studentId,
      contentType: entry.contentType,
      sourceId: (entry.sourceId || '').slice(0, 128),
      sourceTitle: entry.sourceTitle.slice(0, 220),
      generatedSummary: (entry.generatedSummary || '').slice(0, 4000),
      modelInformation: entry.modelInformation.slice(0, 100),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `aiGeneratedContent/${contentId}`);
  }
}

// --- Admin CRUD & Analytics ---
async function ensureParentProgramExists(programId: string): Promise<void> {
  const ref = doc(db, 'programs', programId);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  const fallback = DEMO_PROGRAMS.find((p) => p.programId === programId) || DEMO_PROGRAMS[0];
  await setDoc(ref, {
    ...fallback,
    programId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

async function ensureParentYearExists(yearId: string, programId: string, yearNumber: number): Promise<void> {
  const ref = doc(db, 'academicYears', yearId);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await ensureParentProgramExists(programId);
  const fallback =
    DEMO_ACADEMIC_YEARS.find((y) => y.yearId === yearId || y.yearNumber === yearNumber) ||
    DEMO_ACADEMIC_YEARS[0];
  await setDoc(ref, {
    ...fallback,
    yearId,
    programId,
    yearNumber,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

async function ensureParentSubjectExists(subjectId: string): Promise<void> {
  const ref = doc(db, 'subjects', subjectId);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  const fallback = DEMO_SUBJECTS.find((s) => s.subjectId === subjectId);
  if (!fallback) return;
  await ensureParentYearExists(fallback.yearId, fallback.programId, fallback.yearNumber);
  await setDoc(ref, {
    ...fallback,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function upsertProgram(program: ProgramItem, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'programs', program.programId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    const payload = {
      programId: program.programId,
      programCode: program.programCode.slice(0, 30),
      programName: program.programName.slice(0, 160),
      programDescription: program.programDescription.slice(0, 2000),
      status: program.status,
    };
    if (shouldCreate) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        programCode: payload.programCode,
        programName: payload.programName,
        programDescription: payload.programDescription,
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `programs/${program.programId}`);
  }
}

export async function upsertAcademicYear(year: AcademicYearItem, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'academicYears', year.yearId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    if (shouldCreate) {
      await ensureParentProgramExists(year.programId);
      await setDoc(ref, {
        ...year,
        yearTitle: year.yearTitle.slice(0, 80),
        subtitle: year.subtitle.slice(0, 160),
        description: year.description.slice(0, 1500),
        imageUrl: (year.imageUrl || '').slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        yearTitle: year.yearTitle.slice(0, 80),
        subtitle: year.subtitle.slice(0, 160),
        description: year.description.slice(0, 1500),
        displayOrder: Math.min(10, Math.max(1, year.displayOrder)),
        imageUrl: (year.imageUrl || '').slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `academicYears/${year.yearId}`);
  }
}

export async function upsertSubject(subject: SubjectItem, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'subjects', subject.subjectId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    const safeSubject = {
      ...subject,
      subjectCode: subject.subjectCode.slice(0, 32),
      subjectName: subject.subjectName.slice(0, 160),
      description: subject.description.slice(0, 3000),
      objectives: subject.objectives.slice(0, 15),
      imageUrl: (subject.imageUrl || '').slice(0, 500),
      displayOrder: Math.min(200, Math.max(1, subject.displayOrder)),
    };
    if (shouldCreate) {
      await ensureParentYearExists(safeSubject.yearId, safeSubject.programId, safeSubject.yearNumber);
      await setDoc(ref, { ...safeSubject, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      // Ensure a default published chapter exists so lessons can be added right away
      const chapId = `chap_${safeSubject.subjectId}`.slice(0, 128);
      const chapRef = doc(db, 'chapters', chapId);
      if (!(await getDoc(chapRef)).exists()) {
        await setDoc(chapRef, {
          chapterId: chapId,
          subjectId: safeSubject.subjectId,
          chapterTitle: `Module 1: ${safeSubject.subjectName}`.slice(0, 180),
          chapterDescription: `Core topics and lessons for ${safeSubject.subjectName}.`.slice(0, 1500),
          displayOrder: 1,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      await updateDoc(ref, {
        yearId: safeSubject.yearId,
        yearNumber: safeSubject.yearNumber,
        subjectCode: safeSubject.subjectCode,
        subjectName: safeSubject.subjectName,
        description: safeSubject.description,
        objectives: safeSubject.objectives,
        imageUrl: safeSubject.imageUrl,
        status: safeSubject.status,
        displayOrder: safeSubject.displayOrder,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `subjects/${subject.subjectId}`);
  }
}

export async function deleteSubjectRecord(subjectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'subjects', subjectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `subjects/${subjectId}`);
  }
}

export async function upsertChapter(chapter: ChapterItem, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'chapters', chapter.chapterId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    const safeChapter = {
      ...chapter,
      chapterTitle: chapter.chapterTitle.slice(0, 180),
      chapterDescription: chapter.chapterDescription.slice(0, 1500),
      displayOrder: Math.min(100, Math.max(1, chapter.displayOrder)),
    };
    if (shouldCreate) {
      await ensureParentSubjectExists(safeChapter.subjectId);
      await setDoc(ref, { ...safeChapter, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        chapterTitle: safeChapter.chapterTitle,
        chapterDescription: safeChapter.chapterDescription,
        displayOrder: safeChapter.displayOrder,
        status: safeChapter.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chapters/${chapter.chapterId}`);
  }
}

export async function upsertLesson(lesson: LessonItem, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'lessons', lesson.lessonId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    const safeLesson = {
      ...lesson,
      lessonTitle: lesson.lessonTitle.slice(0, 200),
      lessonDescription: lesson.lessonDescription.slice(0, 2000),
      learningObjectives: lesson.learningObjectives.slice(0, 15),
      lessonContent: lesson.lessonContent.slice(0, 45000),
      importantTerms: lesson.importantTerms.slice(0, 30),
      examples: lesson.examples.slice(0, 15000),
      codeSnippet: (lesson.codeSnippet || '').slice(0, 10000),
      formulas: (lesson.formulas || '').slice(0, 5000),
      practiceExercises: lesson.practiceExercises.slice(0, 15),
      references: lesson.references.slice(0, 20),
      videoUrl: (lesson.videoUrl || '').slice(0, 500),
      diagramCaption: (lesson.diagramCaption || '').slice(0, 500),
      displayOrder: Math.min(200, Math.max(1, lesson.displayOrder)),
    };
    if (shouldCreate) {
      await ensureParentSubjectExists(safeLesson.subjectId);
      await setDoc(ref, { ...safeLesson, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        subjectId: safeLesson.subjectId,
        chapterId: safeLesson.chapterId,
        yearNumber: safeLesson.yearNumber,
        lessonType: safeLesson.lessonType,
        lessonTitle: safeLesson.lessonTitle,
        lessonDescription: safeLesson.lessonDescription,
        learningObjectives: safeLesson.learningObjectives,
        lessonContent: safeLesson.lessonContent,
        importantTerms: safeLesson.importantTerms,
        examples: safeLesson.examples,
        codeSnippet: safeLesson.codeSnippet,
        formulas: safeLesson.formulas,
        practiceExercises: safeLesson.practiceExercises,
        references: safeLesson.references,
        videoUrl: safeLesson.videoUrl,
        diagramCaption: safeLesson.diagramCaption,
        displayOrder: safeLesson.displayOrder,
        status: safeLesson.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lessons/${lesson.lessonId}`);
  }
}

export async function deleteLessonRecord(lessonId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'lessons', lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `lessons/${lessonId}`);
  }
}

export async function upsertLearningResource(
  resource: LearningResourceItem,
  isNew: boolean,
): Promise<void> {
  try {
    const ref = doc(db, 'learningResources', resource.resourceId);
    const shouldCreate = isNew || !(await getDoc(ref)).exists();
    const safeRes = {
      ...resource,
      lessonId: (resource.lessonId || '').slice(0, 128),
      resourceName: resource.resourceName.slice(0, 200),
      resourceDescription: resource.resourceDescription.slice(0, 2000),
      fileUrl: resource.fileUrl.slice(0, 800),
      fileName: (resource.fileName || '').slice(0, 255),
      mimeType: (resource.mimeType || '').slice(0, 120),
      uploadedByName: resource.uploadedByName.slice(0, 120),
    };
    if (shouldCreate) {
      await setDoc(ref, {
        ...safeRes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        subjectId: safeRes.subjectId,
        lessonId: safeRes.lessonId,
        yearNumber: safeRes.yearNumber,
        resourceName: safeRes.resourceName,
        resourceDescription: safeRes.resourceDescription,
        resourceType: safeRes.resourceType,
        fileUrl: safeRes.fileUrl,
        fileName: safeRes.fileName,
        mimeType: safeRes.mimeType,
        fileSize: safeRes.fileSize,
        approvalStatus: safeRes.approvalStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `learningResources/${resource.resourceId}`);
  }
}

export async function deleteLearningResource(resourceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'learningResources', resourceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `learningResources/${resourceId}`);
  }
}

export async function fetchAdminAnalyticsData(): Promise<{
  users: UserProfile[];
  allProgress: StudentProgressItem[];
  allQuizAttempts: QuizAttemptItem[];
}> {
  try {
    const [uSnap, pSnap, qSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(200))),
      getDocs(query(collection(db, 'studentProgress'), limit(300))),
      getDocs(query(collection(db, 'quizAttempts'), limit(300))),
    ]);
    return {
      users: uSnap.docs.map((d) => d.data() as UserProfile),
      allProgress: pSnap.docs.map((d) => d.data() as StudentProgressItem),
      allQuizAttempts: qSnap.docs.map((d) => d.data() as QuizAttemptItem),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminAnalytics');
  }
}

export async function adminUpdateUser(
  targetUid: string,
  adminUid: string,
  updates: { role?: 'student' | 'admin'; accountStatus?: 'active' | 'suspended'; email?: string },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      ...(updates.role ? { role: updates.role } : {}),
      ...(updates.accountStatus ? { accountStatus: updates.accountStatus } : {}),
      updatedAt: serverTimestamp(),
    });
    if (updates.role === 'admin' && updates.email) {
      await setDoc(doc(db, 'admins', targetUid), {
        uid: targetUid,
        email: updates.email,
        grantedBy: adminUid,
        createdAt: serverTimestamp(),
      });
    } else if (updates.role === 'student' && targetUid !== adminUid) {
      await deleteDoc(doc(db, 'admins', targetUid)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}
