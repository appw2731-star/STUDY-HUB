# STUDY HUB Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` contains user email and personal profile fields; ONLY `request.auth.uid == userId` or verified `isAdmin()` may read or write it. No blanket `isSignedIn()` reads exist on `/users`.
2. **Owner-Scoped Learning Artifacts**: Every subcollection under `/users/{userId}` (`notes`, `flashcards`, `mindmaps`, `planner`, `quizzes`, `sessions`) requires `request.auth.uid == userId`, `incoming().ownerId == request.auth.uid`, valid path IDs, immutable `ownerId` and `createdAt`, and server `request.time` timestamps.
3. **Verified Identity & Admin Integrity**: All standard writes require `request.auth.token.email_verified == true`. Admin role is verified ONLY via `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or bootstrapped admin email (`webrokib@gmail.com`) combined with `request.auth.token.email_verified == true`. Users cannot self-assign admin privileges.
4. **Community Moderation & Action-Based Updates**: Community post authors can edit `title`/`body`/`status`; other verified users may ONLY trigger specific allowlisted actions (`upvotes` increment by 1 or setting `reported: true`). Admins can moderate any post. Comments require the parent `/community/{postId}` to exist and cannot be orphaned.
5. **Library & Platform Config Governance**: Published `/library/{resourceId}` entries are readable by signed-in users (`resource.data.published == true || isAdmin()`); creation, editing, and deletion are restricted strictly to `isAdmin()`.

## 2. The "Dirty Dozen" Malicious Payloads
1. **PII Snooping**: User B attempts `get(/users/userA)` -> MUST return `PERMISSION_DENIED`.
2. **Privilege Escalation on Registration**: User A attempts to create `/users/userA` with shadow key `isAdmin: true` or `role: "admin"` -> MUST return `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Caller with `email: "webrokib@gmail.com"` and `email_verified: false` attempts to write `/adminConfig/platform` -> MUST return `PERMISSION_DENIED`.
4. **Identity Spoofing in Notes**: User A creates `/users/userA/notes/note1` with `ownerId: "userB"` -> MUST return `PERMISSION_DENIED`.
5. **ID Poisoning**: User A writes `/users/userA/notes/../../evil$id` or 200-char ID -> MUST return `PERMISSION_DENIED`.
6. **Timestamp Forgery**: User A creates a note with client-forged `createdAt` instead of `request.time` -> MUST return `PERMISSION_DENIED`.
7. **Immutable Field Tampering**: User A updates `/users/userA/notes/note1` trying to alter `createdAt` or `ownerId` -> MUST return `PERMISSION_DENIED`.
8. **Resource Exhaustion / Array Flooding**: User A submits 50 subjects on `/users/userA` (max 20) or 35,000-char note content -> MUST return `PERMISSION_DENIED`.
9. **Unauthorized Library Mutation**: Non-admin student attempts to create or overwrite `/library/book1` -> MUST return `PERMISSION_DENIED`.
10. **Community Post Hijack**: User B attempts to edit `title` or `body` of User A's community post -> MUST return `PERMISSION_DENIED`.
11. **Community Upvote Inflation**: User B attempts to jump `upvotes` by +500 instead of +1 -> MUST return `PERMISSION_DENIED`.
12. **Orphaned Comment Write**: User A writes `/community/nonexistent-post/comments/c1` where parent post does not exist -> MUST return `PERMISSION_DENIED`.
