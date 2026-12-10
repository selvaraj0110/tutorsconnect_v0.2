# TutorConnect 2.0

A frontend demonstration for parents in India to find school tutors, request a free class and follow it through to a review. Teachers manage enquiries and illustrative subscriptions. An admin approves profiles and moderates reports. All participants, portraits and activity are fictional. Changes stay in the current browser.

## Try it

Open the site and select **Parent**, **Teacher** or **Admin** under **Try a demo account**. The header’s **Demo mode** menu switches roles without erasing your practice requests. The default parent is Priya Narayan (`p1`) and the default teacher is Ananya Iyer (`t1`).

1. As Parent, open **Find tutors** and look for Ananya. Choose **Book free demo**, select a time, review the lesson details and send the request.
   To compare options first, select **Compare** on two or three search results and choose **Compare tutors**. Your selection stays with your demo parent account as you browse pages.
2. Switch to **Teacher** and open that reference in **Demo requests**. Accept it or propose a different time.
3. Switch back to **Parent** and confirm. The teacher can simulate completion, then the parent can leave one review.
4. To try registration, log out and choose **Sign up**. Use a fictional Indian-format mobile number, a fictional email and **123456** for both sample OTPs. The provider lets you simulate a pending, failed or verified identity check. Registered accounts appear under **Demo mode → All demo accounts**. Demo OTP login returns to the most recent account for that role on this browser. On a new browser it opens the preset parent or teacher. The entered phone number is discarded.
5. For a new teacher, finish onboarding, select **Submit for review**, then switch to **Admin → Teachers**. Verify the checklist and approve the profile. Switch back to that teacher to activate a sample plan. **Expired teacher** is a shortcut to Kavya Raj (`t13`), who already has a confirmed session.

Choose **தமிழ்** in the language menu for core sign-in, navigation, search and booking labels. On a small screen, use the navigation drawer or account menu to change the language after login. Admin copy, some validation messages, account settings, supporting pages and fictional tutor biographies are in English.

## Publish the ready-built website

Use **TutorConnect-GitHub-Pages.zip** for this option. It already contains the production build.

1. Extract the ZIP on your computer. The top level contains `index.html`, `mark.svg`, `assets/`, `.nojekyll` and third-party notices.
2. Open the public GitHub repository where you want this demo. Select **Add file → Upload files**. Upload the extracted contents, including the entire `assets` folder, at the root and commit to your publishing branch. The prebuilt package uses a flat root so you can see `index.html` alongside `assets`.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select the branch you used, the **/(root)** folder, then **Save**.
4. Open the link GitHub shows when deployment finishes. A directory listing, README or blank page is a reason to check the branch, the folder, the location of `index.html` and the filenames inside `assets`.

For a repository already hosting another website, a separate repository or publishing branch lets you try this build without replacing that website. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Run or edit the source

Use Node.js 24 and npm. Extract **TutorConnect-Source.zip** and open a terminal in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Production files require an HTTP server so that browsers can load JavaScript modules. To run the release build locally, use the following commands.

```sh
npm run build
npm run preview
```

No environment variables or service accounts are needed for the app. Vite uses relative asset paths and hash routes, so an address such as `/<repository>/#/parent/search` survives a refresh.

### Publish from editable source

Commit the extracted source at your repository root, including the hidden `.github` folder. Choose **Settings → Pages → GitHub Actions**. In **Actions**, open **Publish TutorConnect to GitHub Pages** and choose **Run workflow** on your publishing branch. This manual workflow checks the app, builds it, tests the compiled site and deploys the resulting `dist` directory. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --with-deps --only-shell chromium
npm run test:e2e
```

On Windows or macOS, use `npx playwright install --only-shell chromium` for the browser step. The browser tests launch the production preview under `/TutorConnect/`. You can also point them at a running instance with `TUTORCONNECT_TEST_URL`. Run them in an isolated test workspace. Optional `TUTORCONNECT_SCREENSHOTS` sets a directory for the release screenshots.

## Project notes

The December 9 build began as a standalone React/TypeScript app because the earlier website repository was unavailable to that build. This handover continues that implementation and preserves its branding, local imagery, dependency lockfile and role-specific screens.

- Classes 1–12, academic subjects and fictional data only. State Board is on for the demo. An admin can change curriculum settings.
- The default demo is 30 minutes in India Standard Time. Regional distance values are seeded estimates.
- Illustrative monthly teacher prices are ₹299 for Basic (10 leads), ₹599 for Professional (30) and ₹999 for Premium (unlimited). Longer terms use the monthly price multiplied by the selected number of months. An early renewal applies a fresh allowance when the prepaid cycle starts.
- The full workflow can be exercised in one browser. Other people, devices and browser profiles will have independent practice data. Local role selection is a simulation. Enter fictional details only.
- **Demo mode → Reset demo data** restores the fictional starting data after confirmation. Exact home addresses, real identity documents, real payment credentials and external communications are outside this prototype.

The route inventory, integration notes and production work are in [Architecture](docs/architecture.md). Verification results and screenshots are in [QA](docs/qa.md).
