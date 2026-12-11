# Security Summary

**Reviewed Files**: 28
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unsafe Dynamic Links | `src/components/LessonViewer.tsx`, `src/components/CourseLibraryView.tsx`, `src/components/LearningResourcesView.tsx` | 275, 313, 252 | Dynamic video and learning resource links only checked whether URLs started with `#`, allowing scriptable URL schemes such as `javascript:` or `data:` if stored. | High | Fixed | Added a shared `isSafeHref` helper in `src/lib/urlSafety.ts` permitting only `http:`, `https:`, and confined `/uploads/` paths, plus `rel="noopener noreferrer"`. |
| Database URL Allowlist | `firestore.rules` | 57–70, 155, 173 | Firestore rules checked string length on `videoUrl`, `fileUrl`, `imageUrl`, and `profileImage` without enforcing safe URL schemes at the database boundary. | High | Fixed | Added positive URL-scheme pattern helpers (`isSafeOptionalUrlOrPath`, `isSafeOptionalHttpUrl`, `isSafeResourceUrl`) and re-deployed the updated rules. |
| Server-Side Request Validation | `server.ts` | 141–200, 293–331 | URL validation checked only basic IPv4 literals and `.local`/`.internal` suffixes, missing IPv6 private/loopback/link-local addresses, numeric/hex IP encodings, URL credentials, and DNS resolutions pointing to internal IPs. | High | Fixed | Added IPv6 (`::1`, `fc00::/7`, `fe80::/10`, `::ffff:` mapped IPv4), credential, alternate IP literal, and `dns.lookup(..., { all: true })` private-IP checks on `/api/resources/validate-url`. |
| File Upload Content & Header Safety | `server.ts` | 202–236, 287–289, 349–354, 650–655 | Uploaded file downloads lacked `X-Content-Type-Options: nosniff` and sandbox CSP headers; uploads relied only on filename extensions without verifying file magic bytes; oversized uploads fell through to Express's default error page instead of returning JSON. | Medium | Fixed | Added file signature validation (`matchesFileSignature`), security headers (`X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`), and a JSON error handler returning HTTP 413 on `LIMIT_FILE_SIZE`. |
| Unverified Email Login Handling | `src/App.tsx` | 198–203 | Accounts without a verified email address proceeded into `ensureUserProfile`, failing later with an unclear Firestore permission error. | Low | Fixed | Added an explicit `fbUser.emailVerified` guard in the authentication listener before profile initialization. |
| Admin Self-Suspension & Error Handling | `src/components/AdminConsole.tsx` | 166–170, 1227–1271 | Admins could click `Suspend` on their own active admin row, several admin actions lacked `try/catch` error banners, lesson editor lacked a chapter selector and video URL validation, and lesson/material deletes had no confirmation step. | Medium | Fixed | Guarded the active admin row against self-suspension/demotion, added `try/catch` error banners across all admin sections, added video URL scheme validation, added a chapter selector, and added two-step delete confirmations. |
| Multi-Chapter Lesson Duplication | `src/components/CourseLibraryView.tsx` | 232–288 | Chapters with zero assigned lessons fell back to rendering all lessons in the subject, duplicating lessons across chapters. | Low | Fixed | Removed the cross-chapter fallback and displayed a clear empty-chapter message when no lessons are assigned. |
| Lesson Reader State Bleed | `src/App.tsx` | 587 | Switching between lessons via Previous/Next kept the prior lesson's AI Tutor drawer and messages in memory. | Low | Fixed | Added `key={activeLesson.lessonId}` to `<LessonViewer>` so each lesson mounts cleanly. |
| Image Error Cache & Protocol Check | `src/components/SafeImage.tsx` | 10–30 | Changing the image `src` on a reused `<SafeImage>` kept the previous `failed` state and did not validate URL protocols. | Low | Fixed | Added `useEffect` to reset `failed` on `src` changes and restricted image URLs to `http:`, `https:`, or relative `/` paths. |
| Bookmark Deep-Linking & Tutor Prompts | `src/App.tsx`, `src/components/AiReviewerStudio.tsx`, `src/components/FlashcardsStudio.tsx`, `src/components/AiTutorWorkspace.tsx`, `src/components/SettingsView.tsx` | 345–360, 144–156, 89–102, 264–270, 25–29 | Opening bookmarked reviewers or flashcard decks did not pre-select the saved item; quick prompts without an attached lesson sent incomplete trailing-colon prompts to Gemini; settings inputs did not sync on external profile refresh. | Low | Fixed | Added bookmark deep-linking props (`initialReviewerId`, `initialFlashcardSetId`), prefilled input instead of sending incomplete prompts without a lesson, and synchronized `SettingsView` state with `profile` changes. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Gemini API Key Isolation | `server.ts` | `GEMINI_API_KEY` is read strictly server-side from `process.env` inside `/api/ai/*` and `/api/documents/analyze` and is never bundled into client JavaScript. |
| API Authentication | `server.ts` | All AI generation, document extraction, file upload, and external URL check endpoints verify Firebase ID tokens via JWKS (`jwtVerify`) in `requireFirebaseAuth`. |
| Static Upload Path Confinement | `server.ts` | `/uploads/:filename` strips paths via `path.basename`, enforces `^[a-zA-Z0-9._-]+$`, verifies resolution inside `UPLOADS_DIR`, and serves files with `nosniff` and sandbox CSP headers. |
| Client vs. Admin RBAC | `src/App.tsx`, `firestore.rules` | Admin navigation routes require `profile.role === 'admin'` in the UI, and Firestore security rules enforce admin checks (`exists(/admins/$(uid))` or verified bootstrap admin email) on all curriculum writes and user management queries. |
| Private Student Data Isolation | `firestore.rules`, `src/lib/firestoreService.ts` | Progress, quiz attempts, saved reviewers, flashcard sets, bookmarks, and tutor chat history are scoped by `studentId == request.auth.uid` on read and write. |

## PoC Verification

### Unsafe Dynamic Links (`javascript:` / `data:` URLs)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Dynamic Link Protocol |
| Impact | High |
| Affected File | `src/components/LessonViewer.tsx:268`, `src/components/CourseLibraryView.tsx:312`, `src/components/LearningResourcesView.tsx:251`, `firestore.rules:57` |
| Test Scenario | `javascript:alert(document.domain)` or `data:text/html,<script>alert(1)</script>` supplied as `videoUrl` or `fileUrl` |

#### How It Was Fixed
Dynamic link rendering now passes every `videoUrl` and `fileUrl` through `isSafeHref()` in `src/lib/urlSafety.ts`, and `firestore.rules` rejects non-`http(s)` / non-`/uploads/` URLs on database writes.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload `javascript:alert(1)` is submitted in Admin Lesson Editor or written to Firestore | Reaches `normalizeSafeHttpUrl()` in `src/components/AdminConsole.tsx:702` |
| 2 | `parsed.protocol` is `'javascript:'`, failing the `'http:'` / `'https:'` check | Admin form rejects save with an error banner |
| 3 | Even on direct Firestore write, `isSafeOptionalHttpUrl` in `firestore.rules:62` fails `val.matches('^https?://.*')` | **Blocked at DB & Render Layer** |

#### Conclusion
**Fix Verified** - Unsafe URL schemes are rejected at form submission, Firestore rules validation, and React link rendering.

---

### SSRF Protection Bypass via IPv6, Decimal IPs, Credentials, and Private DNS

#### Summary
| Field | Value |
|---|---|
| Issue Type | Insufficient Outbound URL Validation |
| Impact | High |
| Affected File | `server.ts:141–200`, `server.ts:293–331` |
| Test Scenario | `http://[::ffff:127.0.0.1]/admin`, `http://2130706433/`, `http://user@169.254.169.254/`, or a domain resolving to `10.0.0.1` sent to `POST /api/resources/validate-url` |

#### How It Was Fixed
`server.ts` now strips IPv6 brackets, rejects embedded credentials (`username`/`password`), rejects numeric/hex/octal single-label hostnames, detects IPv4-mapped IPv6 and ULA/link-local ranges in `isPrivateIpAddress()`, and performs `dns.lookup(cleanHost, { all: true })` to verify resolved IPs before returning `valid: true`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Authenticated client sends `{"url":"http://[::ffff:127.0.0.1]/admin"}` to `/api/resources/validate-url` | Passes `requireFirebaseAuth` |
| 2 | `isBlockedPrivateHostname` strips `[` `]` and passes `::ffff:127.0.0.1` to `isPrivateIpAddress()` (`server.ts:163`) | Extracts mapped IPv4 `127.0.0.1` -> `isPrivateIpv4` returns `true` |
| 3 | Handler responds HTTP `400` (`Local or private network URLs are not allowed.`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - IPv4-mapped IPv6, IPv6 local/link-local ranges, embedded URL credentials, integer IP hostnames, and private DNS resolutions are all blocked.

---

### File Upload Header Spoofing, Missing Sandbox Headers, and Oversized Upload Errors

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated File Signatures & Unhandled Upload Error |
| Impact | Medium |
| Affected File | `server.ts:202–236`, `server.ts:287–289`, `server.ts:349–354`, `server.ts:744–759` |
| Test Scenario | Uploading an HTML/script payload renamed to `.pdf` or uploading a file >25 MB to `/api/resources/upload` |

#### How It Was Fixed
Added magic-byte signature verification in `matchesFileSignature()`, added `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'; sandbox` response headers on `/uploads/:filename`, and added an Express error handler for `multer.MulterError` returning structured JSON `413`/`400` responses.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Authenticated request uploads `<script>...</script>` named `notes.pdf` | Passes extension allowlist check for `.pdf` |
| 2 | `matchesFileSignature(file.buffer, '.pdf')` (`server.ts:204`) checks `%PDF-` header bytes | Returns `false`; endpoint responds HTTP `400` JSON |
| 3 | Any valid uploaded file served via `GET /uploads/:filename` includes `nosniff` and `sandbox` CSP headers (`server.ts:287–289`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - Extension-spoofed uploads are rejected, uploaded downloads are sandboxed against browser sniffing/script execution, and oversized upload errors return clean JSON.
