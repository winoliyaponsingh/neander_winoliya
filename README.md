# Release Desk

Release Desk is a starter app for the Neander design engineering assignment. It lets a fictional product team review proposed releases. It uses React, TypeScript, Vite, and local demo data.

## Run locally

Use Node.js 24.x with npm. The version is pinned in `package.json` and `.nvmrc`.

```sh
git clone https://github.com/neanderhq/neander-design-engineering-assignment.git
cd neander-design-engineering-assignment
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run `npm run build` and then `npm run preview`. Deploy the generated `dist/` directory to a static host. The app uses hash URLs so release details can be opened directly on a static host.

## What should work

- Browse nine releases across To review, Approved, Draft, and Needs changes. Each entry shows its owner, area, description, priority, and review date.
- Search by title, owner, area, description, or release ID. Combine search with a status filter.
- Open any release to see its context, proposed change preview, and seeded review comments. The proposed change preview is a static mockup.
- Approve with or without a comment, or request changes with a comment. The decision appears in the review history and updates the release status, overview counts, and filter results.
- Optionally categorize a review comment as Question, Suggestion, or Required change. **None** is selected by default and clears any category. Select one chip, switch categories, or select it again to clear it. The category stays with the submitted comment in browser storage; uncategorized comments remain supported.
- Resolve or reopen categorized feedback. Only nonempty comments explicitly marked Question, Suggestion, or Required change count as outstanding issues; uncategorized historical notes, responses, and empty approval entries stay in history without inflating counts. A review decision alone does not classify a comment. Approving with unresolved Required change feedback opens a confirmation with **Keep reviewing** and **Approve anyway**; approval leaves feedback open.
- After a successful approval or change request, use **Review next** to open the next pending release in priority order. If the queue is complete, return to the overview. The selected review mode is preserved.
- Open the app on desktop or mobile. Decisions and added comments are stored in the current browser. **Reset demo data** restores the seeded state.

## Phase 1 redesign

The overview uses a desktop table with neutral headers, compact mobile cards, and counted status filters. The featured next release is excluded from the upcoming review queue so each pending release appears once in the briefing. Search combines with product area, owner, and priority filters. The default Review priority order puts To review first, then Needs changes, with higher priority and earlier review dates first within each group. Priority and review-date sorting are also available from the sort control or desktop column headings. Display labels are separate from the original stored status values so existing browser reviews remain compatible.

Reset demo data is in the page footer. Release IDs, hash routes, all nine sample releases, and the `release-desk-reviews-v1` storage format are preserved. The existing detail and review workflow uses the same shared visual styles. Satoshi is loaded from Fontshare with system font fallbacks. The base font size is 16px, with larger labels and responsive layouts for readable tables, forms, and menus.

Reusable display components live in `src/components/`, and filtering/sorting is isolated in `src/release-view.ts`. Run `npm test` for the filtering and sorting regression checks, and `npm run build` for the TypeScript and production build checks.

The optional **Review mode** button in the top navigation opens a compact release navigator beside the existing context, preview, comments, and review form. Switch releases directly from the list, or use the release picker on mobile. **Exit review mode** in the same navigation returns to the selected release's standard detail page. Links such as `#/releases/RD-101?view=split` preserve the selected release and mode across reloads and browser navigation. Unsubmitted comments stay with each release while navigating during the current page session; submitted decisions use the existing browser storage format.

Feedback resolution states are stored separately under `release-desk-feedback-v1`, keyed by release and append-only comment position (`seed:n` or `review:n`). This preserves all seeded and previously saved comments and decisions without migration. Resolution changes sync between tabs and persist across reloads; **Reset demo data** clears both review history and resolution overrides. Resolving feedback does not change a release's approval status.

Release context and proposed changes are visible together beside feedback and the review form. Status, priority, and the unresolved count share a bordered summary box. The layout follows natural page height rather than squeezing feedback into a fixed-height nested scroller; longer histories remain fully accessible through normal page scrolling. Review mode uses the same layout, with a release picker at smaller desktop widths. Mobile layouts stack the panels and retain readable text and accessible controls.

## Deploy to Vercel

Import the existing `winoliyaponsingh/neander_winoliya` GitHub repository with `main` as the production branch and the repository root as the root directory. The committed `vercel.json` configures the Vite framework, `npm ci`, `npm run build`, and the `dist` output directory. `package.json` selects Node.js 24.x for the build.

The app uses hash routes, so release details and review mode do not require server-side rewrites. Review comments and feedback states remain in each visitor's browser localStorage. Verify the production URL in an unsigned browser session to confirm that visitors are not asked to log in. Local Vercel project metadata is excluded from Git.

## Work in your own repository

Use the `starter-v1` commit as your starting point and preserve its history. After creating your own empty repository, rename the current remote to `starter`, add your repository as `origin`, and push your branch there.

```sh
git remote rename origin starter
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

The app and its fictional data are provided for candidates to modify and deploy for the assignment.
