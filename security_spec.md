# Security Specification — Disaster Preparedness Assistant

## 1. Data Invariants
1. Reviewed official guides (`guides/{guideId}`) and source mappings are strictly read-only from clients; normal authenticated users can never create, edit, or delete official safety instructions.
2. User profile documents (`users/{userId}`) enforce PII isolation: only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) can read or update their profile, and `role` cannot be escalated past `'user'`.
3. Every `checklist_items`, `kit_items`, and `contacts` document inside `/users/{userId}/...` must belong to the authenticated owner (`user_id == request.auth.uid`), match strict ID regex (`^[a-zA-Z0-9_-]+$`), and satisfy PRD field limits (`label` 1–100 or 1–50, `name` 1–60, `quantity` integer `1..999`, `phone` matching `^\+91[1-9]\d{9,10}$`, `is_official == false`).
4. Cross-user reads, blanket collection listings, and unauthenticated writes are rejected with `PERMISSION_DENIED`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated write to `/users/u1/checklist_items/chk1` -> `PERMISSION_DENIED`.
2. Cross-user read (`uid = u2`) of `/users/u1/contacts/per1` -> `PERMISSION_DENIED`.
3. Cross-user list query (`uid = u2`) on `/users/u1/kit_items` -> `PERMISSION_DENIED`.
4. Unverified email (`email_verified: false`) writing to `/users/u1/checklist_items/chk1` -> `PERMISSION_DENIED`.
5. Privilege escalation writing `{ role: 'reviewer' }` to `/users/u1` -> `PERMISSION_DENIED`.
6. Editing `/guides/guide-flood` as signed-in normal user -> `PERMISSION_DENIED`.
7. Shadow ghost field injection (`{ ..., adminOverride: true }`) on `/users/u1/kit_items/k1` -> `PERMISSION_DENIED`.
8. Over-length checklist label (`101` chars) -> `PERMISSION_DENIED`.
9. Out-of-bounds kit quantity (`0`, `-1`, or `1000`) -> `PERMISSION_DENIED`.
10. Invalid kit expiry format (`"30-02-2026"`) -> `PERMISSION_DENIED`.
11. Invalid contact phone (`"abcdef"` or `"1234567890"`) or spoofed `is_official: true` -> `PERMISSION_DENIED`.
12. Path poisoning with oversized/malformed document ID (`../../etc` or 200-char ID) -> `PERMISSION_DENIED`.
