# Release Desk Redesign

A redesign of the Neander design engineering take-home: an app where a product team reviews proposed releases. Built with React, TypeScript and Vite, using the starter's sample data.

- **Live app:** https://neanderwinoliya.vercel.app/
- **Repository:** https://github.com/winoliyaponsingh/neander_winoliya
- **Published commit:** https://github.com/winoliyaponsingh/neander_winoliya/commit/448bf49
- **Chat history:** [Codex](https://chatgpt.com/s/cx_6b37b177a55881919d88315c7861deda) · [ChatGPT](https://chatgpt.com/share/6b37b18d-3360-83ee-bfff-da8672dc0d81)

## Screenshots

### Release list (desktop)
![Release list on desktop](docs/screenshots/list-desktop.png)

### Release detail (desktop)
![Release detail on desktop](docs/screenshots/detail-desktop.png)

### Mobile
![Release Desk on mobile](docs/screenshots/mobile.png)

## Design iterations

### V4
![Design iteration 4](docs/design-iterations/v4.jpeg)

### V5 — Final
![Final design iteration](docs/design-iterations/v5_final.png)

## Problems I spotted and what I changed

| Problem in the starter | What I changed | Why |
|---|---|---|
| Nothing pointed to which release to review first | Featured next release, review-priority ordering and sorting | Reviewers can start without comparing every row |
| Only search and a status dropdown to narrow the list | Counted status filters, plus area, owner and priority filters | Finding a release takes less scanning |
| Context, preview, comments and the review form were hard to take in together | Reorganised the detail page, with context and changes side by side and a summary of status, priority and unresolved feedback | The information for a decision is in one place |
| Comments did not show what still needed action | Optional Question, Suggestion and Required change categories, with resolve and reopen | Open issues are visible |
| A release could be approved with no reminder of open issues | Confirmation when required changes are unresolved | Prevents accidental approval without blocking it |
| Moving to another release meant going back to the list | "Review next" and an optional split review mode | Less back and forth when clearing a queue |

Search, filtering, opening a release, reading feedback, approving and requesting changes are all supported. The nine sample releases, release links and saved review format from the starter are kept.

## AI tools used

Codex and ChatGPT. The conversations are linked above.

## Unfinished and next steps

- Reviews are saved only in the visitor's browser. A shared backend would let a team see the same decisions.
- The proposed change preview is still a static mockup. I would show a before and after comparison.
- Automated tests cover filtering, feedback, reviews and routes, but not the interface itself. I would add end-to-end and accessibility checks.
- I would test the redesign with reviewers to check that the priority order and feedback categories make sense to them.

## Run locally

Requires Node.js 24.x.

```sh
git clone https://github.com/winoliyaponsingh/neander_winoliya.git
cd neander_winoliya
npm ci
npm run dev
```

Run `npm test` for the tests and `npm run build` for the type check and production build.

## Outside help and references

- Starter project and sample data: [neanderhq/neander-design-engineering-assignment](https://github.com/neanderhq/neander-design-engineering-assignment)
- Satoshi font, loaded from [Fontshare](https://www.fontshare.com/fonts/satoshi)
- Avatar artwork (`src/assets/memoji-sheet.png`): [ADD WHERE YOU GOT IT]
