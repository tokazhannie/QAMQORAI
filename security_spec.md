# Security Specification — QAMQOR AI Care Map

## 1. Data Invariants
1. **Public vs. PII Split**: `care_organizations` and `approved_volunteers` hold only public institutional or sanitized volunteer display fields (never phone numbers or residential addresses of individual volunteers/applicants). `help_requests` and `volunteer_applications` contain PII (`fullName`, `phone`, `location`) and are readable/listable/updatable/deletable **strictly** by verified admins (`isAdmin()`).
2. **Verification Before Publication**: Volunteer applicants write to `volunteer_applications` with `status == 'pending'`. They can never self-approve (`status == 'approved'`) or write directly to `approved_volunteers`. Only an admin can approve and publish a sanitized `approved_volunteers` entry.
3. **Help Request State Integrity**: Public help requests must start with `status == 'pending'`, server timestamps (`request.time`), and if `targetOrganizationId` is non-empty, it must reference an existing `care_organizations/{orgId}` document.
4. **Admin Email Spoofing Defense**: `isBootstrappedAdmin()` and `isAdmin()` require both `request.auth != null` and `request.auth.token.email_verified == true`.
5. **No Shadow Fields or Unbounded Strings**: Every `create` uses `hasAll` + `hasOnly`; every `update` uses `isValid[Entity](incoming())` + `affectedKeys().hasOnly([...])`; every string and list enforces strict `.size()` caps.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Help Request**: `{ ..., isAdmin: true }` -> Rejected (`hasOnly` check).
2. **State Shortcutting on Help Request**: `{ ..., status: 'completed' }` on create -> Rejected (`status == 'pending'`).
3. **Volunteer Self-Approval**: `{ ..., status: 'approved' }` on `volunteer_applications` create -> Rejected (`status == 'pending'`).
4. **Direct Public Write to `approved_volunteers`**: Non-admin creates/updates `approved_volunteers/vol1` -> Rejected (`isAdmin()`).
5. **PII Scraping via `list` on `help_requests`**: Non-admin runs `getDocs(collection(db, 'help_requests'))` -> Rejected (`isAdmin()`).
6. **PII Read via `get` on `volunteer_applications`**: Non-admin reads `volunteer_applications/app1` -> Rejected (`isAdmin()`).
7. **Unverified Admin Email Spoof**: Auth token `{ email: 'toklik.toklik33@gmail.com', email_verified: false }` -> Rejected (`email_verified == true`).
8. **ID Poisoning**: Document ID > 128 chars or containing `../` or `$` -> Rejected (`isValidId()`).
9. **Client Timestamp Tampering**: `{ ..., createdAt: Timestamp(2020-01-01) }` -> Rejected (`createdAt == request.time`).
10. **Immutable `createdAt` Overwrite**: Admin update tries to alter `createdAt` -> Rejected (`incoming().createdAt == existing().createdAt`).
11. **Value Poisoning / Oversized Comment**: Help request `comment` > 500 chars or `services` array > 10 items -> Rejected (`.size()` checks).
12. **Orphaned Target Organization ID**: Help request specifies non-existent `targetOrganizationId: 'fake_org_999'` -> Rejected (`exists(...)`).
