# Plan — Pharmacon consultation workflow

Scope is large; work is grouped into 5 focused changesets. Existing login, Reference Assistant, Messages, Directory, Profile, Community, and messaging APIs stay untouched except where noted.

## 1. Consultation service layer

**New file:** `src/lib/consultation-service.ts`
Wraps real endpoints via existing `apiFetch`:
- `listOrders(pharmacistId)` → `GET /api/consultations/pharmacist/{id}`
- `getOrder(orderId)` → `GET /api/consultations/{orderId}`
- `requestPayment(orderId, {actorUserId, requestedFee, reason})`
- `confirmPayment(orderId, {actorUserId})`
- `closeOrder(orderId, {actorUserId})`
- `getRemittance(pharmacistId)` → admin remittance endpoint
- `acceptAgreement(userId)` → `POST /api/professional-agreement/{userId}/accept`

Types: `ConsultationOrder`, `ConsultationStatus` (`FREE_ACTIVE|PAID_REQUIRED|PAYMENT_SUBMITTED|PAYMENT_CONFIRMED|IN_PROGRESS|CLOSED|RATED`), `Remittance`.

All endpoints are treated as best-effort: on 404/network error the UI shows a clean "Consultation tracking not available yet" empty state instead of crashing.

## 2. Service Clients rebuild

**File:** `src/routes/service-clients.tsx` (rewrite content, keep route).

Remove: fake earnings/withdrawals/transactions/schedules and the mock imports from `src/lib/service-clients-mock.ts` (file kept but unused; can delete).

New tabs: Overview · Client Requests · Active Consultations · Closed Consultations · Earnings Due · Agreement.

- **Overview** — real counters from `listOrders` (active, pending payment, closed, paid, free) + remittance summary. Note: "Paid consultation tracking is being prepared…" when API empty.
- **Client Requests** — orders in FREE_ACTIVE / PAID_REQUIRED / PAYMENT_SUBMITTED / PAYMENT_CONFIRMED / IN_PROGRESS. Card shows client name/phone, service type, Free/Paid badge, status, amountPaid, updatedAt, Open Chat.
- **Active Consultations** — opens split view: existing message polling on `order.conversationId` via current messaging service, plus a right-hand ConsultationTools panel with Request Paid, Confirm Payment, Close buttons + payment panel when `PAYMENT_SUBMITTED` (amountPaid, note, proof image).
- **Closed** — CLOSED/RATED with rating/review/closed date.
- **Earnings Due** — remittance panel only; red block warning when `blockedFromPaidOrders`. No withdrawal UI, no fake money.
- **Agreement** — shows current agreement status; if unaccepted, embeds accept flow.

Modals: `RequestPaymentModal` (reason + ₦500/₦1000 radio), `ConfirmPaymentModal`, `CloseConsultationModal`. Guard Request Paid button when `remittance.blockedFromPaidOrders`.

## 3. Professional agreement gate

**New file:** `src/routes/agreement.tsx` — full agreement text, checkbox, Accept & Continue → `acceptAgreement(userId)` → `updateUser({professionalAgreementAccepted:true})` → navigate `/dashboard`. Fallback: on API failure, still store locally as `pharmacon_professional_agreement_accepted_{userId}` and proceed.

**Edit:** `src/lib/auth-context.tsx` — add optional `professionalAgreementAccepted?: boolean`; hydrate from response or localStorage on signIn.

**Edit:** `src/lib/app-shell.tsx` — extend existing pharmacist guard: if verified & approved but `!professionalAgreementAccepted` and route ≠ `/agreement` & ≠ `/profile` & ≠ `/pending-verification`, redirect to `/agreement`. Students/clients unaffected.

## 4. Registration face photo requirement

**Edit:** `src/routes/register.tsx` (pharmacist branch only):
- Remove PCN licence history URL field entirely (already gone per prior turn — verify).
- Add required Cloudinary photo uploader with live preview using existing `uploadImageToCloudinary`.
- Block submit until `avatarUrl` present.
- Send both `avatarUrl` and `profileImageUrl` in payload for backend field-name safety.
- Helper text: "Upload a clear professional photo of your face…"
- Students/clients: photo NOT required.

## 5. Global new-message notifications

**New file:** `src/lib/message-notifications.tsx` — `MessageNotificationsProvider` mounted in `__root.tsx` (only when authed):
- Polls `messagingService.listConversations(userId)` every 12 s.
- Tracks previous unread total; on increase → toast "New client message on Pharmacon" + short beep via existing `message-alerts.ts` WebAudio helper.
- Exposes unread total via context so Messages + Service Clients sidebar links can show a badge (extend `AppShell` sidebar item).
- "Enable notifications" button (rendered in Profile → Message Alerts section) that requests `Notification.requestPermission()` once; when granted, provider fires `new Notification(...)` on unread bump.
- Dedupe by tracking last-seen unread count per conversation; never notify for own sends (unread count naturally excludes those).

## Non-goals / preservation

- No changes to Reference Assistant, login, verification API, Directory list logic, Community, or existing `/api/messages/*` calls.
- `service-clients-mock.ts` left in repo untouched (unused) to avoid import breakage elsewhere; can prune later.
- WhatsApp alerts remain "Coming soon" copy in Profile — no backend calls.

## Technical notes

- All new endpoints assumed to return JSON `{ ... }`; wrap each call in try/catch and surface friendly errors via `sonner` toasts.
- Remittance rule (3 uncleared) is enforced by backend; UI trusts `blockedFromPaidOrders` flag and additionally disables Request Paid button locally.
- Order → conversation link uses `order.conversationId` returned by `getOrder`.
- Attachment sending in consultation chat reuses existing Cloudinary image/video upload already in `messages.tsx` — extracted into a small shared helper only if trivial; otherwise inline in ConsultationChat.

Ready to implement on approval.
