/**
 * Security Rule Verification Suite for LingoTahta (Phase 0 Spec)
 * Documents the 12 adversarial "Dirty Dozen" assertions against firestore.rules.
 * Can be executed against Firebase Rules Unit Testing when emulator is active.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payloadSummary: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read/Write',
    collectionPath: '/users/userA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'auth: null',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'auth.token.email_verified: false',
  },
  {
    id: 3,
    name: 'Cross-User Profile Spoof',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'auth.uid: userB writing /users/userA',
  },
  {
    id: 4,
    name: 'UID Injection in Payload',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: '{ uid: "userB", ... }',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Create',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: '{ ..., isAdmin: true }',
  },
  {
    id: 6,
    name: 'Client-Forged Timestamp',
    collectionPath: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: '{ createdAt: new Date("2020-01-01") }',
  },
  {
    id: 7,
    name: 'Immutable Field Mutation',
    collectionPath: '/users/userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'Updating createdAt or uid on existing profile',
  },
  {
    id: 8,
    name: 'Orphan Subcollection Write',
    collectionPath: '/users/userA/vocab/card1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'Creating vocab card without existing parent /users/userA',
  },
  {
    id: 9,
    name: 'Resource Exhaustion (Oversized String)',
    collectionPath: '/users/userA/vocab/card1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'term with 2000 characters (> 120 max)',
  },
  {
    id: 10,
    name: 'Path ID Poisoning',
    collectionPath: '/users/userA/vocab/bad id$%',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'Invalid document ID characters outside ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 11,
    name: 'Out-of-Bounds Mastery/Array',
    collectionPath: '/users/userA/vocab/card1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'mastery: 99 (> 5 max)',
  },
  {
    id: 12,
    name: 'Blanket List Enumeration',
    collectionPath: '/users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'Authenticated user listing /users collection',
  },
];
