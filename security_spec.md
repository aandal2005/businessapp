# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Admin Authority**: Only verified Google accounts matching the configured owner email (`aandalpriya94@gmail.com`) with `email_verified == true` OR listed in `/admins/{uid}` with `email_verified == true` can manage services, prices, announcements, gallery items, shop settings, or read/modify customer PII records.
2. **PII Isolation**: Collections containing customer personal data (`/appointments`, `/enquiries`, `/complaints`) are strictly write-only (`create`) for unauthenticated visitors and strictly `get`/`list`/`update`/`delete` restricted to `isAdmin()`.
3. **Public Storefront Reads**: `/settings/shop`, `/services`, `/galleryItems`, and active `/announcements` (`resource.data.active == true`) are readable publicly so customers can browse prices, packages, photos, and notices without signing in.
4. **No Shadow Fields**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`. Every `update` validates the complete schema with `isValid[Entity](incoming())` plus `diff(existing()).affectedKeys().hasOnly(...)`.
5. **Initial Status & Timestamp Integrity**: Public submissions must start in their initial state (`appointments.status == 'pending'`, `enquiries.status == 'new'`, `complaints.status == 'open'`) and set `createdAt == request.time` and `updatedAt == request.time`.
6. **ID Poisoning & Volumetric Limits**: Single-document operations validate `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string enforces a `.size()` upper bound matching `firebase-blueprint.json`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: Caller claims `email: "aandalpriya94@gmail.com"` with `email_verified: false` attempting `services` write -> DENIED.
2. **Anonymous PII Scrape (`appointments` list)**: Unauthenticated or non-admin user runs `list` on `/appointments` -> DENIED.
3. **Anonymous PII Scrape (`enquiries` get)**: Non-admin user attempts `get` on `/enquiries/enq-1` -> DENIED.
4. **Anonymous PII Scrape (`complaints` list)**: Non-admin user attempts `list` on `/complaints` -> DENIED.
5. **Shadow Field Injection on Booking Create**: Customer adds `isApproved: true` to `/appointments/apt-1` -> DENIED (`hasOnly` check).
6. **Status Shortcutting on Booking Create**: Customer sets `status: "confirmed"` on create -> DENIED.
7. **Timestamp Forgery on Enquiry Create**: Customer sends client `createdAt: "2020-01-01"` instead of `serverTimestamp()` -> DENIED.
8. **Oversized String Denial-of-Wallet**: Customer submits `description` with 1,500 chars on `/complaints/cmp-1` -> DENIED (`size() <= 600`).
9. **ID Poisoning**: Attacker writes to `/appointments/../../bad$id!` -> DENIED (`isValidId`).
10. **Non-Admin Price Tampering**: Signed-in non-admin tries updating `/services/svc-1` `price` to `0` -> DENIED.
11. **Inactive Announcement Leak**: Public visitor queries `/announcements` without filtering `active == true` -> DENIED.
12. **Self-Assigned Admin Escalation**: Non-admin user attempts to create `/admins/{theirUid}` -> DENIED.
