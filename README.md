# HSGswisscovery – Primo NDE Customization

Customizations for the HSG view of Primo NDE (New Discovery Experience).
Based on the [ExLibris customModule](https://github.com/ExLibrisGroup/customModule) (see [README-exlibris.md](README-exlibris.md)) and the [SLSP customModule](https://github.com/Swiss-Library-Service-Platform/slsp-primo-nde-customModule).

All coding guidelines (for humans and AI agents) are in [AGENTS.md](AGENTS.md).

## Quickstart

```bash
git clone git@github.com:HSG-Library/hsg-primoNDE-view.git
cd hsg-primoNDE-view
npm install
npm run build        # once, the proxy needs dist/ for the asset manifest
npm run start:proxy
```

Open http://localhost:4201/nde/home?vid=41SLSP_HSG:HSGswisscovery_TestNDE&lang=de

The proxy forwards everything to the sandbox (`proxy/proxy.const.mjs`), only our code and `src/assets` come from local.
Changes in `src/assets` are visible after a reload, code changes after the automatic rebuild.
Restart `npm run start:proxy` after changing the proxy config.

## Development

- **Components:** one folder per feature, prefix `hsg-` (selector `custom-hsg-…`). Register the component for a hook in `src/app/custom1-module/customComponentMappings.ts`.
  Hooks: `nde-<component>-before|after|top|bottom`; the bare `nde-<component>` replaces the original component. Only **one** component per hook.
- **SLSP code:** `slsp-*` components, `src/assets/css/custom.css` and `src/assets/js/custom.js` come from SLSP – don't change them, take updates from the SLSP repo.
- **CSS:** HSG styles go into the block `HSG START` … `HSG END` at the end of `src/assets/css/custom.css`. Same selector as SLSP is enough to override. On SLSP updates replace everything above the block.
- **Tests:** `npm run test:hsg`, also run in CI. Only the unit tests of the HSG modules (`src/app/hsg-*`, `src/app/services/hsg-*`) run – the SLSP specs are not maintained by us and are skipped. Tests of the Node scripts in `scripts/`: `npm run test:scripts` (also in CI).
- **Lint:** `npm run lint`, also run in CI. Only HSG code is linted (`eslint.config.js`), including accessibility checks for templates.
- **Build:** `npm run build` → `dist/41SLSP_HSG-<VIEW_ID>.zip`. View code for local builds: `build-settings.env`.

### SLSP sync

`npm run slsp-sync` takes over a new SLSP version and merges it with our HSG changes – no copying by hand.

- Branch `slsp-upstream` contains only SLSP's files (exact copies, one commit per SLSP version). Never edit it by hand.
- The script adds the new SLSP version to `slsp-upstream` and merges it into a new branch `slsp-sync` (from `origin/develop`). git does a 3-way merge with the last synced SLSP version as base: HSG changes are kept, SLSP changes are taken over, conflicts are committed as they are. The report (conflicts, hooks used twice, SLSP commits, changed files) is written to a Markdown file.
- Options: `--ref <slsp branch/tag/sha>` (default `main`), `--base <ref>` (default `origin/develop`), `--slsp-repo <local clone>`, `--report <file>`. Read token for the private SLSP repo: env `SLSP_REPO_TOKEN`.
- The script never pushes and doesn't touch your working tree. Review with `git diff origin/develop...slsp-sync`.
- **Merge sync PRs with "Create a merge commit"** – squash or rebase drops the link to `slsp-upstream` and the next sync conflicts everywhere (the script stops with an error in that case).

### Debugging

- **Console errors:** errors from our code are logged with the prefix `**HSG-SWISSCOVERY**` (`src/app/hsg-error-handler/hsg-error-handler.ts`). Errors without the prefix come from the NDE shell and are logged by its own handler (`custom-error-handler.ts`, ExLibris code – not ours).
- **Real source of an error:** the console links every error to the handler that logged it, not to the code that threw. Look at the first app frame in the stack trace, or add both handlers to the DevTools ignore list (_Settings > Ignore list > Add regex rule_: `custom-error-handler\.ts|hsg-error-handler\.ts`) so the link points to the first frame outside them.
- **Store and hostComponent:** `src/app/hsg-host-store-search` adds a console API to search the shell's NgRx store, see its `README.md`.

## Translations

All labels are maintained in Alma, not in the code: _Discovery > Labels > NDE Custom Defined Labels_.
Key format: `hsg.<module>.<key>`, e.g. `hsg.reportBrokenLink.linkText`.
Use them in templates with `{{ 'hsg.<module>.<key>' | safeTranslate | async }}` (`src/app/pipes/safe-translate.pipe.ts`).
List new keys in the component's `README.md`.

## Conventions

- Format with [Prettier](https://prettier.io/): `npm run format` / `npm run format:check` (also run in CI). Only HSG files are formatted – `.prettierignore` is an allowlist, SLSP and ExLibris files keep their formatting to keep diffs against their versions small.
- Coding guidelines for humans and AI agents: [AGENTS.md](AGENTS.md).

## Branches and releases

| Branch / event                     | Workflow              | Result                                                                |
| ---------------------------------- | --------------------- | --------------------------------------------------------------------- |
| Pull request to `develop` / `main` | `ci.yml`              | tests + build                                                         |
| Push to `develop`                  | `develop-package.yml` | pre-release `latest-develop` with the package for the test view       |
| Push to `main`                     | `release.yml`         | release `vYYYY.MM.DD-HHMMSS` with the package for the production view |

The view codes are set in the workflow files (`env: VIEW_ID`).
Upload the zip from the release in Alma: _Discovery > View List > Edit > Manage Customization Package_. There is no API for this, it stays manual.

## Open points

Known issues and open decisions: [OPEN-POINTS.md](OPEN-POINTS.md)

## Contact

systemlibrarian@unisg.ch

## Links

- ExLibris customModule: https://github.com/ExLibrisGroup/customModule
- SLSP customModule: https://github.com/Swiss-Library-Service-Platform/slsp-primo-nde-customModule
- Old HSG Primo VE view: https://github.com/HSG-Library/hsg-primo-view
- ETH customModule: https://github.com/eth-library/customModule-eth
