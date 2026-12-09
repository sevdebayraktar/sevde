# Security Specification: LingoTahta Smartboard Language System

## 1. Data Invariants
1. **Identity Ownership**: All user profiles (`/users/{userId}`) and subcollections (`/users/{userId}/vocab/{cardId}`, `/users/{userId}/lessons/{lessonId}`, `/users/{userId}/boardNotes/{noteId}`) belong strictly to the authenticated user whose verified `request.auth.uid == userId`.
2. **Master Gate Integrity**: Subcollection documents (`vocab`, `lessons`, `boardNotes`) require the parent `/users/{userId}` document to exist and have `uid == request.auth.uid`, and every subcollection document must declare `ownerId == request.auth.uid`.
3. **Immutability**: `uid`, `ownerId`, and `createdAt` cannot be changed after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Field Boundaries**: No shadow/ghost keys allowed (`keys().hasAll(...)` and `keys().hasOnly(...)` on create; `affectedKeys().hasOnly(...)` on update). All strings enforce `.size()` limits; all enums and integer bounds (`dailyGoal` 5..50, `mastery` 0..5) are enforced.
5. **No Blanket Reads**: Listing `/users` is strictly denied (`allow list: if false`). Subcollection `list` operations validate `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Read `/users/userA` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Create `/users/userA` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-User Profile Spoof**: UserB writes to `/users/userA` -> `PERMISSION_DENIED`.
4. **UID Injection in Payload**: UserA creates `/users/userA` with `{ uid: "userB", ... }` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Create**: UserA creates `/users/userA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Client-Forged Timestamp**: UserA creates `/users/userA` with `createdAt: "2020-01-01"` instead of server `request.time` -> `PERMISSION_DENIED`.
7. **Immutable Field Mutation**: UserA updates `/users/userA` attempting to alter `createdAt` or `uid` -> `PERMISSION_DENIED`.
8. **Orphan Subcollection Write**: UserA creates `/users/userA/vocab/card1` when `/users/userA` does not exist -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: UserA creates vocab card with `term` of length 2000 chars -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: UserA creates vocab card with `cardId = "invalid id with spaces & $"` -> `PERMISSION_DENIED`.
11. **Out-of-Bounds Mastery/Array**: UserA updates vocab card with `mastery: 99` or lesson with 20 dialogue items -> `PERMISSION_DENIED`.
12. **Blanket List Enumeration**: UserA tries to list `/users` collection -> `PERMISSION_DENIED`.
