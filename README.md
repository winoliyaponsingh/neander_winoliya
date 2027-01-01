# Release Desk

Release Desk is a starter app for the Neander design engineering assignment. It lets a fictional product team review proposed releases. It uses React, TypeScript, Vite, and local demo data.

## Run locally

Use Node.js 22.12 or newer with npm.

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
- Resolve or reopen any nonempty feedback comment. Unresolved counts appear beneath each release title in the overview and in its details. Empty approval entries are excluded. Approving with unresolved required changes opens a confirmation with **Keep reviewing** and **Approve anyway**; approval leaves feedback open. Older uncategorized change requests are treated as required changes.
- Open the app on desktop or mobile. Decisions and added comments are stored in the current browser. **Reset demo data** restores the seeded state.

## Phase 1 redesign

The overview uses a desktop table, compact mobile cards, and counted status filters. Search combines with product area, owner, and priority filters. The default Review priority order puts To review first, then Needs changes, with higher priority and earlier review dates first within each group. Priority and review-date sorting are also available from the sort control or desktop column headings. Display labels are separate from the original stored status values so existing browser reviews remain compatible.

Reset demo data is in the page footer. Release IDs, hash routes, all nine sample releases, and the `release-desk-reviews-v1` storage format are preserved. The existing detail and review workflow uses the same shared visual styles. Satoshi is loaded from Fontshare with system font fallbacks. The base font size is 16px, with larger labels and responsive layouts for readable tables, forms, and menus.

Reusable display components live in `src/components/`, and filtering/sorting is isolated in `src/release-view.ts`. Run `npm test` for the filtering and sorting regression checks, and `npm run build` for the TypeScript and production build checks. Node.js 22.12 supports the test command's experimental type-stripping flag.

The optional **Split-pane review** button in the top navigation opens a compact release navigator beside the existing context, preview, comments, and review form. Switch releases directly from the list, or use the release picker on mobile. **Exit split view** in the same navigation returns to the selected release's standard detail page. Links such as `#/releases/RD-101?view=split` preserve the selected release and mode across reloads and browser navigation. Unsubmitted comments stay with each release while navigating during the current page session; submitted decisions use the existing browser storage format.

Feedback resolution states are stored separately under `release-desk-feedback-v1`, keyed by release and append-only comment position (`seed:n` or `review:n`). This preserves all seeded and previously saved comments and decisions without migration. Resolution changes sync between tabs and persist across reloads; **Reset demo data** clears both review history and resolution overrides. Resolving feedback does not change a release's approval status.

The desktop review screen is a compact viewport-height workspace. Release context and proposed changes use keyboard-accessible tabs beside feedback and the review form. Status, priority, and the unresolved count share a bordered summary box. Feedback history scrolls within its panel while the comment input and review actions remain visible. Split mode uses the same layout, with a release picker at smaller desktop widths. Mobile layouts stack the panels and retain readable text and accessible controls.

## Work in your own repository

Use the `starter-v1` commit as your starting point and preserve its history. After creating your own empty repository, rename the current remote to `starter`, add your repository as `origin`, and push your branch there.

```sh
git remote rename origin starter
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

The app and its fictional data are provided for candidates to modify and deploy for the assignment.
