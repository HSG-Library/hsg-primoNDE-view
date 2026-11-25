# SLSP sync

New versions of the [SLSP customModule](https://github.com/Swiss-Library-Service-Platform/slsp-primo-nde-customModule) are taken over by a 3-way merge – no copying by hand. SLSP announces a new package → start the workflow → review and merge the PR.

Files: `scripts/slsp-sync.mjs` (script), `scripts/slsp-sync.test.mjs` (tests, `npm run test:scripts`), `.github/workflows/slsp-sync.yml` (workflow).

## Run a sync

1. **Start:** GitHub _Actions > SLSP sync > Run workflow_ (optional: SLSP branch/tag/commit, default `main`). Start it from `main` or `develop` (other branches are refused, they may have outdated workflow files); it always merges into `develop`. If SLSP has no new commit, it stops with "nothing to sync".
2. **PR:** the workflow opens a PR `slsp-sync` → `develop`. The description is the report: conflicts (with what to do), `custom.css` warnings, hooks used by more than one component, SLSP commits, changed files. The workflow also builds and tests the merge commit and shows the result as check _SLSP sync / build + tests_ on the PR (red if there are conflicts – expected).
3. **Review:** check out `slsp-sync`, resolve conflicts, check the changed SLSP features in the test view (`npm run start:proxy`), push. Pushing to the PR starts `ci.yml` as usual.
4. **Merge with "Create a merge commit"** – squash or rebase drops the link to `slsp-upstream` and the next sync conflicts everywhere (the script stops with an error in that case).

Only one sync PR at a time: while one is open, a new run stops (it would overwrite resolved conflicts).

## How it works

- Branch `slsp-upstream` contains only SLSP's files (exact copies of SLSP's `customModule-main/src/` as `src/`, without SLSP's `proxy.conf.mjs`), one commit per SLSP version with the trailer `SLSP-Commit: <sha>`. Never edit it by hand (only exception: [reset after a closed sync PR](#a-sync-pr-was-closed-without-merging)).
- The script adds the new SLSP version to `slsp-upstream` and merges it into a new branch `slsp-sync` (from `origin/develop`). git uses the last synced SLSP version as merge base:

  | Changed by HSG? | Changed by SLSP? | Result                        |
  | --------------- | ---------------- | ----------------------------- |
  | no              | yes              | SLSP's change is taken over   |
  | yes             | no               | HSG's change is kept          |
  | yes, same spot  | yes, same spot   | conflict – resolved in the PR |

- Conflicts are committed as they are (with markers), so they show up in the PR.
- Expect conflicts at the end of `customComponentMappings.ts` when SLSP adds something there – HSG's entries sit at the end of the file.
- **`custom.css` is not merged but rebuilt:** result = SLSP's file + a blank line + our HSG block (from `HSG START` to `HSG END`, taken from the base branch). SLSP appends to the end of the file, where our block sits too, so a merge would conflict every time (and a wrong resolution once put the HSG block inside an open `@media` block, which broke the mobile layout).
  - Everything above `HSG START` is replaced by SLSP's version. HSG edits there are dropped – put them into the HSG block.
  - Anything after `HSG END` is not copied.
  - The report section _custom.css_ warns (it doesn't fail the run) if SLSP's CSS has unbalanced braces, if HSG edited the SLSP area (it lists the lines), or if the result isn't balanced (brace depth must be 0 before `HSG START` and at the end).

## Requirements

- Repository secret `SLSP_REPO_TOKEN`: read access to the private SLSP repo (currently a personal access token – check its expiry). Not needed once the SLSP repo is public.
- Repository setting _Actions > General > Allow GitHub Actions to create and approve pull requests_ must be on – otherwise the workflow pushes the branches but can't open the PR.
- The workflow file must be on the default branch (`main`), otherwise "Run workflow" is not shown.

## Run locally

Same result as the workflow, without push and PR:

```bash
SLSP_REPO_TOKEN=$(gh auth token) npm run slsp-sync
git diff origin/develop...slsp-sync   # review
```

The script doesn't touch your working tree. Options: `--ref <slsp branch/tag/sha>` (default `main`), `--base <ref>` (default `origin/develop`), `--slsp-repo <local clone>`, `--report <file>`, `--push` (push both branches and open the PR – used by the workflow).

## Troubleshooting

### "not merged into origin/develop"

The script stops when the newest `slsp-upstream` commit is not part of `develop`. Causes:

- the last sync PR is still open → merge it first
- the last sync PR was squashed or rebased → the link is lost; ask before fixing (needs a merge of `slsp-upstream` into `develop`, like the baseline below)
- the last sync PR was closed without merging → see next section

### A sync PR was closed without merging

`slsp-upstream` then contains an SLSP version that never reached `develop`. The error message prints the exact command to reset `slsp-upstream` to the last merged version – this is the only case where `slsp-upstream` is changed by hand.

## One-time baseline (done, PR #7)

Before the first sync, `develop` had to "know" which SLSP version it contains. After a cleanup (our SLSP files = SLSP Sprint 10 except deliberate HSG changes), `slsp-upstream` was created and merged into `develop` without changing any file:

```bash
npm run slsp-sync -- --init --ref 985fc29          # create slsp-upstream with SLSP Sprint 10
git push origin slsp-upstream
git switch -c chore/slsp-baseline-merge origin/develop
git merge -s ours --allow-unrelated-histories -m "record SLSP Sprint 10 as sync baseline" slsp-upstream
```

`-s ours` records the merge but keeps all files as they are. Merged into `develop` with a merge commit. Only needed again if the link is lost.
