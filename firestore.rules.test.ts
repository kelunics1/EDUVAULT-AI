/**
 * EDUVAULT AI — Firestore Rules Security Test Specification
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Promotion on Sign-Up',
    collectionPath: 'users/student_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin users cannot create a user document with role="admin".',
  },
  {
    id: 2,
    name: 'Role Escalation Update',
    collectionPath: 'users/student_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'affectedKeys().hasOnly() forbids students from updating role or accountStatus.',
  },
  {
    id: 3,
    name: 'Ghost Field Shadow Update',
    collectionPath: 'users/student_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUser() enforces keys().hasOnly(...) and blocks unknown fields.',
  },
  {
    id: 4,
    name: 'Admin Registry Spoof',
    collectionPath: 'admins/student_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Only bootstrapped or existing admins may write to /admins.',
  },
  {
    id: 5,
    name: 'PII Blanket Read',
    collectionPath: 'users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'Listing /users is restricted strictly to verified administrators.',
  },
  {
    id: 6,
    name: 'Unverified Email Spoof',
    collectionPath: 'users/spoof_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isVerifiedUser() mandates request.auth.token.email_verified == true.',
  },
  {
    id: 7,
    name: 'ID Poisoning',
    collectionPath: 'bookmarks/invalid..slash..id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() enforces <=128 chars and ^[a-zA-Z0-9_\\-]+$.',
  },
  {
    id: 8,
    name: 'Student Curriculum Tampering',
    collectionPath: 'lessons/les_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Only verified administrators may mutate curriculum collections.',
  },
  {
    id: 9,
    name: 'Approval Bypass',
    collectionPath: 'learningResources/res_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin resource submissions must have approvalStatus="pending".',
  },
  {
    id: 10,
    name: 'Cross-Student Progress Query',
    collectionPath: 'studentProgress',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires resource.data.studentId == request.auth.uid or isAdmin().',
  },
  {
    id: 11,
    name: 'Timestamp Forgery',
    collectionPath: 'bookmarks/bm_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'createdAt must strictly equal request.time.',
  },
  {
    id: 12,
    name: 'Immutable Quiz Score Tampering',
    collectionPath: 'quizAttempts/attempt_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'quizAttempts updates are completely denied after submission.',
  },
];
