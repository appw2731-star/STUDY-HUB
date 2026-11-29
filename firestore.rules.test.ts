/**
 * Phase 0 Security Rules Verification Spec for STUDY HUB
 * Verifies all 12 "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'PII Snooping across user profiles',
    operation: 'get',
    path: '/users/studentA',
    auth: { uid: 'studentB', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow admin field injection on profile create',
    operation: 'create',
    path: '/users/studentA',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { uid: 'studentA', displayName: 'Alice', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified admin email spoof on adminConfig',
    operation: 'update',
    path: '/adminConfig/platform',
    auth: { uid: 'spoofUid', email: 'webrokib@gmail.com', email_verified: false },
    payload: { aiDailyLimitPerUser: 99999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing via mismatched ownerId on notes',
    operation: 'create',
    path: '/users/studentA/notes/note-1',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { id: 'note-1', ownerId: 'studentB', title: 'Hijack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/users/studentA/notes/bad$id%20poison',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { id: 'bad$id%20poison', ownerId: 'studentA', title: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: '/users/studentA/notes/note-2',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { id: 'note-2', ownerId: 'studentA', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable createdAt tampering during update',
    operation: 'update',
    path: '/users/studentA/notes/note-1',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Array flooding exceeding bounded size limit',
    operation: 'update',
    path: '/users/studentA',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { subjects: Array.from({ length: 50 }, (_, i) => `Subj-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unauthorized student write to /library',
    operation: 'create',
    path: '/library/fake-book',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { id: 'fake-book', title: 'Injected Book', published: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-author hijacking community post body',
    operation: 'update',
    path: '/community/post-1',
    auth: { uid: 'studentB', email: 'b@example.com', email_verified: true },
    payload: { body: 'Defaced content' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Community upvote inflation (+500)',
    operation: 'update',
    path: '/community/post-1',
    auth: { uid: 'studentB', email: 'b@example.com', email_verified: true },
    payload: { upvotes: 500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned comment targeting nonexistent post',
    operation: 'create',
    path: '/community/nonexistent-post/comments/c-1',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: { id: 'c-1', postId: 'nonexistent-post', authorId: 'studentA', body: 'Orphan' },
    expected: 'PERMISSION_DENIED',
  },
];
