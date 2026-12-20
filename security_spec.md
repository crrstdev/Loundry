# PickupMe Courier Portal Security Specification

## 1. Data Invariants
1. **Default Deny**: Any unmatched path or operation returns `PERMISSION_DENIED`.
2. **Admin Identity**: Admin checks require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped admin email (`muhammadrizalramadhani017@gmail.com`) or membership in `/admins/{uid}`.
3. **Invite Codes Never Public**: `/courier_registration_codes/{codeId}` is strictly readable and writable by admins only, and stores `codeHash` (SHA-256 hash), never plaintext invite codes.
4. **Courier PII Isolation**: `/couriers/{courierId}` contains PII (`email`, `whatsapp`, `address`). Only the owning courier (`resource.data.authUid == request.auth.uid`) or an admin may `get` it. Only admins may `list` all couriers or mutate `verificationStatus`, `role`, or `active`.
5. **No Self-Verification / Role Escalation**: A courier cannot create or update their own document with `verificationStatus == 'VERIFIED'` or `role != 'COURIER'`.
6. **Parent Integrity & Ownership**: Every `pickup_checklist_items` write verifies its parent `pickup_checklists/{checklistId}` exists and belongs to the courier (or admin).
7. **Terminal State Lock**: Once a `pickup_checklists` document reaches `status == 'PICKUP_CONFIRMED'`, non-admin updates are rejected.
8. **Public QR Verification Zero-PII**: `/checklist_verifications/{documentCode}` allows single-document `get` only (no `list`), strictly disallowing PII keys (`customerName`, `email`, `phone`, `whatsapp`, `address`, `signatureDataUrl`).
9. **Immutable Audit Logs**: `/courier_audit_logs/{logId}` is append-only by admins; updates and deletes are forbidden.
10. **Strict Timestamps & Size Bounds**: Every string field enforces `.size()` limits, every ID matches `^[a-zA-Z0-9_\-]+$`, and `createdAt`/`updatedAt` must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read of `/couriers/c-001`** -> `PERMISSION_DENIED` (auth required).
2. **Spoofed admin email with `email_verified: false`** -> `PERMISSION_DENIED` (verified email required).
3. **Courier self-assigning `role: "SUPERADMIN"` on `/couriers/c-001` create** -> `PERMISSION_DENIED` (role enum locked to `COURIER`).
4. **Courier self-approving `verificationStatus: "VERIFIED"` on update** -> `PERMISSION_DENIED` (only admin may change verification status).
5. **Shadow field injection (`isAdmin: true`) on `/couriers/c-001` create** -> `PERMISSION_DENIED` (`hasOnly()` blocks ghost fields).
6. **Courier A reading Courier B's `/couriers/c-002` PII** -> `PERMISSION_DENIED` (ownership mismatch).
7. **Public `list` scraping on `/checklist_verifications`** -> `PERMISSION_DENIED` (`allow list: if false`).
8. **PII leak injected into `/checklist_verifications/PCL-123` (`email`, `phone`)** -> `PERMISSION_DENIED` (`hasOnly()` restricts strictly to non-PII keys).
9. **Non-admin reading `/courier_registration_codes/code-1`** -> `PERMISSION_DENIED` (admin only).
10. **ID Poisoning with 1,500-char document ID on `/orders/{id}`** -> `PERMISSION_DENIED` (`isValidId()` caps ID at 128 chars).
11. **Non-admin modifying a confirmed checklist (`status: "PICKUP_CONFIRMED"` -> `"DRAFT"`)** -> `PERMISSION_DENIED` (terminal state lock).
12. **Client mutating or deleting `/courier_audit_logs/log-1`** -> `PERMISSION_DENIED` (append-only immutable audit log).
