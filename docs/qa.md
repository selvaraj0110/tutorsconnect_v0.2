# Verification

## Release checks

Checked on 10 December 2026 using Node.js 24, the checked-in npm lockfile and Chromium. The browser suite runs against a production build mounted below a repository path. It uses fictional accounts and an independent browser context for each scenario.

| Check | Coverage |
| --- | --- |
| TypeScript and ESLint | Strict types and source/test linting |
| 20 deterministic unit tests | OTP expiry and attempts, child consent, filtered public projections, booking eligibility, duplicate leads, conflicting slots, booking transitions, review limits and billing-cycle boundaries |
| 15 browser tests | Parent and teacher registration, approvals, failed/successful mock checkout, favourites, compare, cross-role acceptance/rescheduling, reviews, duplicate submissions from two tabs, report resolution, return sign-in, OTP resend, navigation and five screen widths |
| Repository-path hosting | Hash routes, direct navigation, refreshing saved requests, non-root asset URLs and bundled fonts/images |
| Interface validation | Visible error feedback, no-results recovery, keyboard focus restoration after Escape, home and online eligibility, English/Tamil core UI and mobile navigation |

The browser suite checks for uncaught page exceptions, browser-console errors and HTTP resource errors. It also checks that the fictional mobile number and email used during registration are absent from the saved application state.

The 20 unit tests and 15 browser tests passed. For the release check, the GitHub Pages ZIP was extracted and served at `/TutorConnect/` by a plain static server. All 15 browser scenarios passed against those exact files.

## Browser scenarios

1. Register a parent, add a nickname-only child, combine subject/price/text filters, save a favourite and send a booking. Switch to the teacher, propose a time, return to the parent to confirm, simulate completion and verify the submitted review after refresh.
2. Register an online tutor, complete the review checklist and approve it in Admin. Verify the profile remains hidden before payment. Simulate a failed payment and a successful one, inspect the sample invoice, find the new tutor as Parent and accept the incoming request as Teacher.
3. Open a guarded route, recover from an invalid mobile number, use the mobile menu and filter sheet, recover from empty results, close a keyboard-operated dialog and check access-denied and missing-page views.
4. Repeat English and Tamil page and dialog checks at **360, 390, 768, 1024 and 1440 px**. Check page width and visible image loading.
5. Allocate the last remaining lead to a real UI request. Verify the receipt persists, the tutor disappears from search and the teacher receives the enquiry.
6. Compare tutors across results pages. Confirm the three-tutor limit, refresh persistence, price comparison and removing a tutor.
7. Submit the same enquiry in two tabs and verify one booking reference and one teacher notification.
8. Sign out and return to the most recent local parent account with the simulated OTP login.
9. Send a parent report, resolve it as the admin and verify the ticket records the resolution.
10. Test the visible OTP countdown, expiry, three-attempt limit, resend and successful retry.
11. Follow the public footer and parent, teacher and admin navigation destinations and check that each renders its screen.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| [Sign-in, 1440 px](screens/login-1440.png) | [Sign-in, 390 px](screens/login-390.png) |
| [Tutor directory, 1440 px](screens/directory-1440.png) | [Tamil booking form, 390 px](screens/booking-tamil-390.png) |

Chromium was used for this release. Safari, Firefox, physical devices and a full assistive-technology audit were outside the run. Live identity verification, payment, message delivery and GitHub deployment require separate integrations or actions. This handover leaves publication with the project owner.
