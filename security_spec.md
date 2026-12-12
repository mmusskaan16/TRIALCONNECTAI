# TrialconnectAI Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Profile Isolation**: A document at `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId`. `uid` and `createdAt` are immutable once created.
2. **Relational Subcollection Integrity**: Documents under `/users/{userId}/savedTrials/{trialId}` and `/users/{userId}/chatMessages/{messageId}` must enforce `data.uid == userId` and `request.auth.uid == userId`, with `savedAt` / `createdAt` validated against `request.time`.
3. **Contact Message Append-Only Privacy**: Authenticated users may create a `/contactMessages/{messageId}` document only with their own `uid` and `createdAt == request.time`, and may only read their own submitted messages (`resource.data.uid == request.auth.uid`). Updates and deletes are denied.
4. **Strict Payload & Key Allowlisting**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, strict string `.size()` bounds, and `isValidId()` regex validation on all path IDs.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/userA` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/userA` by `userB` -> `PERMISSION_DENIED`
3. Spoofed `uid` (`uid: "victim"`) on create at `/users/attacker` -> `PERMISSION_DENIED`
4. Shadow field injection (`role: "admin"`, `isVerified: true`) on `/users/userA` -> `PERMISSION_DENIED`
5. Forged past timestamp (`createdAt: "2020-01-01T00:00:00Z"`) on create -> `PERMISSION_DENIED`
6. Mutating immutable `uid` or `createdAt` on `/users/userA` update -> `PERMISSION_DENIED`
7. Oversized `bio`/`biomarkerNotes` (> 300 chars) or `content` (> 16000 chars) -> `PERMISSION_DENIED`
8. Invalid path ID (`userA/../admin` or >128 chars) -> `PERMISSION_DENIED`
9. Invalid `nctId` (`FAKE-123`) in `/users/userA/savedTrials/FAKE-123` -> `PERMISSION_DENIED`
10. Unbounded `sources` array (> 12 items) in `chatMessages` -> `PERMISSION_DENIED`
11. Listing `/contactMessages` without owner filter or reading another user's contact message -> `PERMISSION_DENIED`
12. Updating or deleting a submitted `/contactMessages/{id}` -> `PERMISSION_DENIED`
