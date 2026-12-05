# VerifyMyAI

Free, open-source tool to detect AI assistant tampering. Guides users through structured audits of their AI's hidden configurations.

**Live site:** verifymyai.org | **Repo:** github.com/end1989/verifymyai

## Stack

React 19 + Vite 7 + Tailwind CSS 4. No backend, no database, no API keys. Static SPA deployed to Cloudflare Pages. Report generation uses jsPDF + JSZip (client-side only).

## Commands

```bash
npm install              # Install dependencies
npm run dev              # Dev server at localhost:5173
npm test                 # Run all tests (121 tests)
npx vitest run tests/pages/AuditFlow.test.jsx  # Single test file
npm run build            # Production build to dist/
npm run lint             # ESLint
```

## Architecture

Wizard-based SPA with steps: landing → platform → audit → results → evidence → actions

- `src/App.jsx` — Root. Wizard navigation + audit state orchestration
- `src/hooks/useWizard.js` — Step navigation (next/back/goTo/reset)
- `src/hooks/useAuditState.js` — Findings, records, severity, platform selection
- `src/pages/` — One page component per wizard step
- `src/data/` — Prompts, doc prompts (follow-ups), platforms, red flags, resources, cleanup/evidence instructions (data-driven, not hardcoded in components)
- `src/components/` — Shared UI (CopyButton, PromptStep, FindingCard, etc.)
- `src/utils/generateReport.js` — Async ZIP generation (PDF + Screenshots folder) using jsPDF + JSZip

## Safety-Critical Behavior

This tool is built for people who may be in danger. Do NOT break these:

- **Tab title must stay "Safety Resource"** — see `index.html`
- **Emergency Exit (QuickExit.jsx)** — Shield button clears sessionStorage and localStorage and `location.replace`s to an innocuous Google search, so the back button doesn't return here. Esc triggers it, with two exceptions where the first Esc does the local thing and the second exits: in a text field the first Esc leaves the field (so a reflexive Esc can't wipe an audit), and with the resources overlay open it closes the overlay. A component that uses Esc must listen in the capture phase on `window` and call `consumeEscape(e)` from `src/utils/escapeKey.js`; QuickExit skips only Escapes consumed that way. Never use `e.defaultPrevented` for this: code outside the app, such as an extension, can set it and switch the exit off.
- **Exit cannot erase browser history, and the site must say so** — no web API removes a visit from the history list. TrustPact tells users and points them to a private window. Don't reintroduce `history.pushState`/`replaceState` here: they throw a SecurityError for a cross-origin URL.
- **Zero tracking** — No analytics, no cookies, no external requests. Everything runs in-browser.
- **Crisis resources always visible** — CrisisResources.jsx is rendered on every page
- **ResourcesPage** — 70+ organizations across 11 categories (src/data/comprehensiveResources.js)

## Key Patterns

- **Data-driven prompts**: Audit prompts are in `src/data/prompts.js`, keyed by tier (quick/full/deep) and platform. Components render from data, don't contain prompt text.
- **Screenshot handling**: DocumentationPrompt accepts file uploads, reads as dataURLs, passes array to generateReport which embeds them in the PDF and bundles originals in ZIP.
- **Severity levels**: green/yellow/red — determined by findings. Red elevates crisis resources styling.
- **ESLint rule**: `no-unused-vars` ignores variables starting with uppercase or underscore (`varsIgnorePattern: '^[A-Z_]'`).

## Testing

Vitest + React Testing Library + jsdom. Setup in `tests/setup.js` (stubs `localStorage` + `matchMedia`). Test files mirror src structure in `tests/`. Currently 121 tests across 25 test files.

## Deployment

Cloudflare Pages. Push to `master` branch triggers auto-deploy. Build command: `npm run build`, output dir: `dist/`.

## Gotchas

- jsPDF/JSZip are runtime dependencies (not dev) because report generation happens in-browser
- React 19 (not 18) — uses the new JSX transform
- Tailwind CSS 4 via Vite plugin (`@tailwindcss/vite`), not PostCSS
