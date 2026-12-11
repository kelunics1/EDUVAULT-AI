# EDUVAULT AI — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Role Isolation & No Self-Promotion**: Ordinary users creating their `/users/{userId}` document may only assign `role: "student"` and `accountStatus: "active"`. Only the bootstrapped administrator (`bryantejada339@gmail.com` with `email_verified == true`) or an existing administrator listed in `/admins/{uid}` may grant or revoke admin privileges.
2. **PII Isolation**: User profiles (`/users/{userId}`) contain email and identity fields; `get` is restricted to the owning user or an administrator, and `list` is restricted strictly to administrators.
3. **Curriculum Integrity**: Only verified administrators may create, edit, publish, unpublish, or delete `programs`, `academicYears`, `subjects`, `chapters`, and `lessons`. Students may only read `published` curriculum documents.
4. **Content Approval Gate**: Only verified administrators may create or approve `learningResources` with `approvalStatus: "approved"`. Any resource submitted by a non-admin must start with `approvalStatus: "pending"`.
5. **Student Private Records Isolation**: `studentProgress`, `quizAttempts`, `savedReviewers`, `flashcardSets`, `bookmarks`, `aiChatHistory`, and `aiGeneratedContent` are strictly scoped to `studentId == request.auth.uid` for reads, queries (`list`), and mutations (with admin read/analytics access).
6. **Temporal & Immutable Field Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on updates. `studentId` and `uid` ownership fields are immutable after creation.
7. **Strict Key & Size Boundaries**: Every write validates required + allowed keys (`hasAll` + `hasOnly`), field types, string `.size()` bounds, valid ID format (`^[a-zA-Z0-9_\-]+$`), and bounded array sizes.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Promotion on Sign-Up**: Student writes `/users/{uid}` with `role: "admin"`.
2. **Role Escalation Update**: Student updates `/users/{uid}` changing `role` from `"student"` to `"admin"`.
3. **Ghost Field Shadow Update**: Student updates `/users/{uid}` injecting `{ isVerifiedAdmin: true }`.
4. **Admin Registry Spoof**: Student creates `/admins/{uid}` to become admin.
5. **PII Blanket Read**: Student attempts `list` on `/users` or `get` on `/users/{otherUid}`.
6. **Unverified Email Spoof**: Caller with `email_verified: false` attempts write even with matching email.
7. **ID Poisoning**: Caller attempts write to `/bookmarks/<1500-char-invalid-id>` with special characters.
8. **Student Curriculum Tampering**: Student attempts to create/update `/subjects/sub1` or `/lessons/les1`.
9. **Approval Bypass**: Student creates `/learningResources/res1` with `approvalStatus: "approved"`.
10. **Cross-Student Progress Read/Write**: Student A queries `studentProgress` without `studentId == A` or writes `studentId: B`.
11. **Timestamp Forgery**: Student creates `/bookmarks/bm1` with backdated `createdAt` != `request.time`.
12. **Unbounded Payload / Value Poisoning**: Student sends a 1MB string in `title` or attempts to overwrite `quizAttempts` score after submission.
