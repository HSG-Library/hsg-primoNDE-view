# AGENTS.md

Guidelines for AI coding agents (and humans) working in this repository.
Project overview, setup and releases: [README.md](README.md).

## How it works

- This is not a standalone app: the NDE shell (Primo, ExLibris) loads our Angular module at runtime and renders our components as custom elements into hooks (`nde-<component>-before|after|top|bottom`, mapped in `src/app/custom1-module/customComponentMappings.ts`).
- Data comes from the shell: its NgRx store (selectors in `src/app/services/hsg-store.service.ts`) or the `hostComponent` input (the shell component the hook belongs to). Prefer these over reading or changing the shell's DOM – the DOM changes with every NDE release. If DOM access is unavoidable, explain why in a comment.
- Locally, `npm run start:proxy` runs the real Primo sandbox with our local code (see README). Missing Alma labels show up as their keys – that's expected, not a bug.

## Workflow

- **Plan before you build.** If a task is not small, don't start right away: write a short plan, slice it into steps that can be reviewed one by one, and get an OK before implementing. If there are options, show them with pros and cons and say which one you recommend and why.
- **Be critical, don't just agree.** Question the approach if you see a simpler way, a risk or a conflict with these guidelines – also when the idea comes from us. Say so before implementing, not afterwards.
- **Work in reviewable packages.** Keep each change small and focused (one feature or fix). Don't mix refactoring, formatting and features in one change.
- **Ask if you are not sure** – about requirements, behavior, naming or where something belongs. Don't guess.
- **All code must be reviewed by a human** before it is committed – also code written by AI agents.
- **Never commit, never push.** Leave all changes in the working tree for a human to review.
- **Verify before you say it's done:**
  - format: `npm run format` (only HSG files, see `.prettierignore`)
  - lint: `npm run lint` (only HSG code, see `eslint.config.js`) – fix errors, don't add new warnings
  - run the tests: `npm run test:hsg`
  - build: `npm run build`
  - if UI is affected, check it in the browser (`npm run start:proxy`, see README)
  - report what you checked and what you couldn't check.

## Code style

- **Simple over clever.** Write code a colleague understands on first read. No premature abstractions, no tricks.
- **Modern Angular** (v18 – the version is bound to the NDE shell, don't upgrade): standalone components, `inject()`, built-in control flow (`@if`, `@for`, `@switch`), `input()` / `output()` / `model()`. Features that are still developer preview in v18 (signal inputs, `model()`, `toSignal()`) are stable in later versions – use them.
- **Signals over observables.** Use `signal()`, `computed()` and `store.selectSignal(...)` for state. Use RxJS only where it fits better (HTTP, event streams) and convert with `toSignal()` for templates. Signal Forms are not available in Angular 18 – use `ngModel` with signals.
- **RxJS: logic in `pipe()`, empty `subscribe()`.** Side effects go into `tap()`, transformations into the matching operators (`map`, `filter`, `switchMap`, …), error handling into `catchError` at the end of the chain (return `EMPTY` or a fallback value). Call `subscribe()` without handlers. Long-lived streams (store, router events) also need `takeUntilDestroyed()`; HTTP requests and `afterClosed()` complete on their own.
- **No `any`.** Type data from the NDE shell with the interfaces in `src/app/models/hsg.models.ts` (extend them if a field is missing) or use `unknown` and narrow it. `npm run lint` fails on `any`.
- **Explicit access modifiers.** Always write `public` or `private` (or `protected`) on properties and methods.
- **Meaningful names.** Names say what something is or does (`fullDisplayRecord`, `isOpenAccess()`), no abbreviations or generic names (`data`, `tmp`, `x`).
- **Comments** explain _why_, not _what_.
- **README per component:** every component folder (`src/app/hsg-*/`) has a short `README.md` instead of a header comment in the code:
  - what the component does (2–3 sentences)
  - hook (e.g. `nde-view-it-after`) and where it shows up in Primo
  - how to see it: test URL(s), search terms or example records (no personal data)
  - label keys it needs (Alma: _Discovery > Labels > NDE Custom Defined Labels_)
  - optional: config, special cases, known limitations
- **Language:** code, comments and docs in English.
- **Console output:** no leftover debug `console.log`. Logs and errors from HSG code use the prefix `**HSG-SWISSCOVERY**` (`HSG_ERROR_LOG_PREFIX` in `src/app/hsg-error-handler/hsg-error-handler.ts`).
- **Keep docs up to date:** update the component `README.md` when behavior, hook, test URLs or label keys change, and the README when setup, scripts, workflows or conventions change.
- **Existing code:** apply these rules to new code. Bring existing code up to them only where your task touches it anyway – and as a separate change, not mixed into a feature.

## Accessibility

The NDE must stay accessible – our components too.

- Use semantic HTML: `<button>` for actions, `<a href>` for navigation, headings in order, labels for every form field.
- Everything works with the keyboard; focus is visible and lands somewhere sensible (e.g. back on the trigger after closing a dialog).
- Icons and images: `aria-hidden="true"` if decorative, otherwise a text alternative. Icon-only buttons need an `aria-label`.
- Announce status changes (sent, error, loading) with `role="status"` / `aria-live="polite"`.
- Don't rely on color alone, keep sufficient contrast (use the `--slsp-color-*` variables), check with the browser's accessibility tools.
- Works on small screens too: check the layout at mobile width (e.g. browser device toolbar).

## Project rules

- **Don't change SLSP or ExLibris files** (`src/app/slsp-*`, `src/assets/css/custom.css` above the `HSG START` marker, `src/assets/js/custom.js`, `proxy/`). Prettier and ESLint only cover HSG files (`.prettierignore`, `eslint.config.js`) – keep it that way.
- **SLSP updates only via the SLSP sync** ([scripts/README.md](scripts/README.md)) – don't copy SLSP code by hand. Resolving conflicts in a sync PR is the only place where SLSP files are edited. Sync PRs are merged with a merge commit, never squashed. The sync workflow commits and pushes to its own branches (`slsp-upstream`, `slsp-sync`) – an exception to "never commit, never push", the human review happens in the PR. Never edit `slsp-upstream` (only exception: the documented reset after a closed sync PR).
- **HSG code:** one folder per feature, prefix `hsg-`, selector `custom-hsg-…`, registered in `src/app/custom1-module/customComponentMappings.ts`. Only one component per hook – check that the hook is still free.
- **CSS overrides** go into the `HSG START` … `HSG END` block at the end of `src/assets/css/custom.css`. Keep both marker comments: the SLSP sync rebuilds the file as SLSP's version + this block and drops any HSG edit above `HSG START`.
- **Labels** are never hardcoded: use keys `hsg.<module>.<key>` with `safeTranslate` (not `translate`, see `src/app/pipes/safe-translate.pipe.ts`) and list new keys in the component `README.md` – they have to be created in Alma.
- **Router:** use `inject(SHELL_ROUTER)`, not `inject(Router)` (the module's own router is disabled).
- **Tests:** write specs for logic (pure functions, component behavior). Only HSG specs run (`npm run test:hsg`).
- **No new dependencies** without asking.
- **No personal or confidential data** in code, tests, fixtures or prompts (HSG policy) – use placeholders like "Max Muster".
