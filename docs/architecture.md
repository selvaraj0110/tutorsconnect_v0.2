# TutorConnect frontend handover

## Application structure

React and TypeScript render a static application. Vite bundles the local fonts, fictional tutor portraits and lesson illustration. React Router uses hash URLs. A family can refresh a deep link on GitHub Pages because the web server receives the same entry document for every screen.

| Area | Responsibility |
| --- | --- |
| `src/app` | Role guards, navigation, language and account menus, connectivity state, lazy route imports, responsive layout and design tokens |
| `src/components/ui.tsx` | Shared inputs, native modal dialogs with keyboard focus restoration, buttons, badges, toasts, empty states and loading placeholders |
| `src/features/Auth.tsx`, `Profiles.tsx` | Local sign-in, registration, simulated identity handoff, parent and teacher profile wizards, children and weekly availability |
| `src/features/Parent.tsx`, `Comparison.tsx` | Filterable directory, favourites, teacher profiles and comparison of up to three eligible tutors |
| `src/features/Bookings.tsx` | Enquiries, consent, confirmations, booking history, conversations and reviews |
| `src/features/Teacher.tsx`, `Billing.tsx` | Teacher dashboard, lead allowance, plan choices, simulated payment outcomes and sample invoices |
| `src/features/Admin.tsx`, `Common.tsx` | Moderation, account and curriculum settings, reports, support, audit events and notifications |
| `src/domain` | Typed models, eligibility, public field projection, lead accounting, schedule conflicts, status transitions and IST helpers |
| `src/services` | Versioned storage, subscription to state changes, simulated OTP checks and typed marketplace commands |
| `src/mocks`, `src/i18n`, `src/assets` | Seed data, English/Tamil strings, bundled illustration and fictional portrait atlas |
| `tests/unit`, `tests/browser` | Deterministic rules tests and Chromium tests of the compiled website |

## Routes

Prepend `#` to each path when forming a browser URL.

| Audience | Routes |
| --- | --- |
| Public | `/`, `/login`, `/signup`, `/verify`, `/about`, `/how-it-works`, `/faq`, `/help`, `/terms`, `/privacy` |
| Verified registration in progress | `/onboarding/parent`, `/onboarding/teacher` |
| Parent | `/parent/dashboard`, `/parent/children`, `/parent/profile`, `/parent/search`, `/parent/teachers/:id`, `/parent/favourites`, `/parent/bookings`, `/parent/bookings/:id`, `/parent/messages` |
| Teacher | `/teacher/dashboard`, `/teacher/profile`, `/teacher/availability`, `/teacher/requests`, `/teacher/requests/:id`, `/teacher/messages`, `/teacher/reviews`, `/teacher/subscription`, `/teacher/billing` |
| Admin | `/admin/dashboard`, `/admin/teachers`, `/admin/users`, `/admin/subscriptions`, `/admin/bookings`, `/admin/reports`, `/admin/reviews`, `/admin/settings` |
| Account | Each role has `/<role>/notifications` and `/<role>/account`. Parent and teacher also have `/<role>/settings`. Admin settings controls the catalogue. |
| Recovery | `/denied` for role mismatch. Unknown paths show the branded missing-page screen. Unauthenticated workspace routes return to login. |

Directory filters, sorting and pagination use query strings within the hash. A conversation can be opened with `?booking=<ref>`. The admin booking list supports `?ref=<ref>` and `?status=Completed`.

## Data and domain rules

An initial browser session has 16 fictional teachers, 2 parents, 3 child profiles, 6 requests, reviews, complaints and billing examples. Twelve tutors are initially bookable. A fresh seed derives sample appointment dates from the current date so the next slots remain in the future. IDs use a shared local sequence.

- A teacher can receive a new enquiry after profile approval, identity and qualification verification, activation of a paid plan and a remaining lead allowance. The teacher must have weekly availability, at least one enabled teaching option and an active, unpaused account. Home sessions additionally require the separate simulated background check.
- The public tutor projection allowlists name, fictional portrait, bio, qualifications, school, experience, subjects, classes, boards, languages, general service area, estimated distance, fees, modes, weekly availability and displayable rating/status fields. Verification records, PIN, subscription records and document checklists stay outside that projection.
- A pending, accepted, rescheduling or confirmed booking reserves its slot for both participants. Overlap uses the duration saved with the booking. An optional alternate time is a preference until proposed by the teacher. Submission rechecks the child’s class and board, the subject, parental consent, eligibility, capacity and the slot. Repeating the same active enquiry leaves its lead count unchanged.
- The parent submits a pending request. The teacher can accept, reject with a reason or propose a replacement time. The parent confirms an acceptance or proposed time. Either participant may cancel an open request. A teacher can simulate completion of a confirmed lesson, including a future lesson for demonstration. A completed request accepts one review from its parent. Unconfirmed requests expire when their scheduled time passes.
- Paid plans have 10, 30 or unlimited new leads per selected billing cycle. A new or changed plan starts a fresh cycle. Early same-plan renewals extend the paid-through date and queue a fresh allowance for the next cycle boundary. Expired teachers retain confirmed sessions and billing history. Failed or cancelled checkouts leave the existing subscription intact.
- Cross-tab notifications use browser storage events. Critical booking, review and checkout writes use a same-origin Web Lock where available and reread the latest saved state before committing. Role changes are shared across tabs. Browsers without Web Locks use the synchronous single-tab implementation. A real multi-user service requires server-side transactions.
- The browser stores only demonstration data. Mobile and email inputs and registration challenges stay in memory. The public code **123456** is the fixed demo test value. No visitor-supplied code, mobile number or email is saved. Technical access guards on this static site are simulated.

## Integration contracts

The frontend currently has no network API. The following mappings identify the typed implementation and the intended server permissions for a later integration. The HTTP routes and status codes are proposed contracts.

| Proposed method / path | Current implementation and request → response | Server authority to implement |
| --- | --- | --- |
| POST `/auth/challenges`, POST `/auth/challenges/:id/verify` | Registration state machine and `demoAuth.check`, code and expiry → accepted or field error | Rate-limited, purpose-bound SMS or email challenge for an adult account |
| POST `/identity/handoffs` | `demoAuth.handoff`, selected simulated result → Verified, Pending or Failed | Authenticated adult, explicit consent, approved provider or alternative verification |
| GET `/teachers`, GET `/teachers/:id` | `search` and `publicProfile`, filters or tutor ID → safe `TeacherPublicProfile` records | Authenticated parent. Enforce the field allowlist and eligibility on the server. |
| POST `/parents/me/children`, PATCH `/parents/me/children/:id` | `saveChild`, nickname-based `ChildProfile` and consent → updated parent record | Owning parent or guardian |
| PUT `/teachers/me/profile` | `saveTeacher`, profile draft and submit flag → draft or submitted review state | Owning teacher. Sensitive changes require fresh review. |
| POST `/bookings` | `MarketplaceCommands.requestDemo`, actor and `RequestInput` → unique booking reference | Owning parent. Atomically reserve a slot, consume one lead and emit one notification. |
| PATCH `/bookings/:id` | `changeBooking`, status, reason and optional replacement slot → updated history | The specific teacher or parent permitted to perform that transition |
| POST `/bookings/:id/reviews` | `postReview`, stars and written feedback → one review | Parent of a completed booking |
| POST `/bookings/:id/messages` | `sendMessage`, booking and text → a timestamped message and notification | One of the participants with an unblocked conversation |
| POST `/subscriptions/checkout` | `checkout`, plan, billing interval and simulated outcome → `Payment` record | Approved owning teacher. A production backend must derive payment success from the provider. |
| GET / PATCH `/notifications` | Role-specific activity and read flags, current user → own notifications | Authenticated recipient |
| PATCH `/admin/teachers/:id`, PATCH `/admin/reports/:id` | `moderate`, review checklist, stage and reason → profile and audit event. Report resolution adds notes and changes the ticket status. | Authorised administrator with an audit trail |

A backend should return **400** for invalid fields, **401** for an absent or expired session, **403** for an unauthorised role, **409** for conflicts or stale transitions, **429** for throttled challenges and **500** for an unexpected failure. The mock presents validation or conflict messages in the relevant form or toast.

## Before a real launch

1. Replace demo sign-in and role switching with server-managed adult accounts. Implement ownership, consent, session expiry, protected projections and document storage on the server.
2. Separate identity, qualification and home-safety checks. Establish the permitted verification methods and support an alternative identity route.
3. Store bookings in a transactional database. Enforce conflict checks, idempotency, lead quotas, status transitions and review uniqueness on that database.
4. Integrate a payment provider on the server. Verify signed webhooks and make activation idempotent. Agree on pricing, billing, refunds and tax invoices before collecting money.
5. Add opt-in notifications, meeting-link delivery, reporting operations, retention and deletion handling. Establish the process for home visits.
6. Review draft legal copy, State Board eligibility, regional-language copy and accessibility with the intended users and appropriate specialists.
