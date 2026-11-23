#!/usr/bin/env node
// SLSP sync: takes over a new version of the SLSP customModule and merges it with our HSG changes.
// How it works and how to run it: scripts/README.md
//
// - Branch `slsp-upstream` (the "vendor branch") contains only SLSP files, exactly as in the SLSP repo,
//   one commit per synced SLSP version (trailer `SLSP-Commit: <sha>`).
// - A sync adds the new SLSP version to `slsp-upstream` and merges it into branch `slsp-sync`
//   (created from the base branch). git does a 3-way merge with the last synced SLSP version as base,
//   so HSG changes are kept and SLSP changes are taken over. Conflicts are committed with markers.
//   Exception: custom.css is rebuilt (SLSP's file + our HSG START … HSG END block), not merged.
//
// Usage:
//   node scripts/slsp-sync.mjs --init --ref <slsp sha>   create `slsp-upstream` (one-time baseline)
//   node scripts/slsp-sync.mjs [--ref main] [--base origin/develop]
// Options:
//   --slsp-repo <path>   use a local clone of the SLSP repo instead of cloning from GitHub
//   --report <file>      where to write the Markdown report (default: temp dir)
//   --push               push `slsp-upstream` + `slsp-sync` and open the PR (used by .github/workflows/slsp-sync.yml)
// Env:
//   SLSP_REPO_TOKEN      read token for the (private) SLSP repo; not needed with --slsp-repo or a public repo
//   GH_TOKEN             token for `gh` (only with --push; locally `gh auth login` is enough)
//
// Without --push the script never pushes. It never changes the current working tree.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SLSP_REPO = 'Swiss-Library-Service-Platform/slsp-primo-nde-customModule';
const SLSP_SOURCE_DIR = 'customModule-main/src';
const TARGET_DIR = 'src';
// SLSP's proxy config is not ours: our proxy/ folder is the ExLibris version with HSG rules
const EXCLUDED_PATHS = ['src/proxy.conf.mjs'];
const VENDOR_BRANCH = 'slsp-upstream';
const SYNC_BRANCH = 'slsp-sync';
const SLSP_COMMIT_TRAILER = 'SLSP-Commit';
const MAPPING_FILE = 'src/app/custom1-module/customComponentMappings.ts';
const CUSTOM_CSS_FILE = 'src/assets/css/custom.css';
const LOG_PREFIX = '[slsp-sync]';

// ---------- pure functions (tested in slsp-sync.test.mjs) ----------

export function parseArguments(argv) {
  const options = {
    init: false,
    ref: undefined,
    base: 'origin/develop',
    slspRepo: undefined,
    report: undefined,
    push: false,
  };
  for (let index = 0; index < argv.length; index++) {
    const argument = argv[index];
    const nextValue = () => {
      const value = argv[++index];
      if (!value || value.startsWith('--')) {
        throw new Error(`${argument} needs a value`);
      }
      return value;
    };
    switch (argument) {
      case '--init':
        options.init = true;
        break;
      case '--ref':
        options.ref = nextValue();
        break;
      case '--base':
        options.base = nextValue();
        break;
      case '--slsp-repo':
        options.slspRepo = nextValue();
        break;
      case '--report':
        options.report = nextValue();
        break;
      case '--push':
        options.push = true;
        break;
      default:
        throw new Error(`Unknown argument: ${argument}`);
    }
  }
  // the baseline must point to the exact SLSP version our code was cleaned up against
  if (options.init && !options.ref) {
    throw new Error('--init needs --ref <slsp sha>');
  }
  // the baseline is pushed and merged by a human (see scripts/README.md)
  if (options.init && options.push) {
    throw new Error('--init cannot be combined with --push');
  }
  options.ref ??= 'main';
  return options;
}

/** The PR target: `origin/develop` → `develop`. Only remote branches make sense for a PR. */
export function pullRequestBaseBranch(base) {
  const match = base.match(/^origin\/(.+)$/);
  if (!match) {
    throw new Error(`--push needs --base origin/<branch>, got "${base}"`);
  }
  return match[1];
}

/** Active (not commented out) entries like `['nde-view-it-after', HsgReportBrokenLinkComponent],` */
export function findHookMappings(mappingSource) {
  const entryPattern = /^\[\s*['"](nde-[\w-]+)['"]\s*,\s*(\w+)\s*\]/;
  return mappingSource
    .split('\n')
    .map((line) => line.trim().match(entryPattern))
    .filter((match) => match !== null)
    .map(([, hook, component]) => ({ hook, component }));
}

/**
 * In a Map the last entry wins, so a hook used by two different components silently hides one.
 * The same entry twice is ignored – that happens on both sides of a conflict and is no duplicate.
 */
export function findDuplicateHooks(hookMappings) {
  const componentsByHook = new Map();
  for (const { hook, component } of hookMappings) {
    const components = componentsByHook.get(hook) ?? [];
    if (!components.includes(component)) {
      componentsByHook.set(hook, [...components, component]);
    }
  }
  return [...componentsByHook]
    .filter(([, components]) => components.length > 1)
    .map(([hook, components]) => ({ hook, components }));
}

const HSG_START_LINE = /^\/\*=+ HSG START =+\*\/$/;
const HSG_END_LINE = /^\/\*=+ HSG END =+\*\/$/;
const HSG_BANNER_LINE = /^\/\*{5,}\/$/;

/**
 * The HSG block of custom.css: from the banner above `HSG START` to the banner below `HSG END`.
 * Bounded by the markers, not "to the end of the file" – anything after `HSG END` (e.g. a stray `}`) is not ours.
 */
export function extractHsgBlock(css) {
  const { cssLines, first, last } = locateHsgBlock(css);
  return cssLines.slice(first, last + 1).join('\n') + '\n';
}

/** Everything above the HSG block – the part that belongs to SLSP. */
export function cssBeforeHsgBlock(css) {
  const { cssLines, first } = locateHsgBlock(css);
  return cssLines.slice(0, first).join('\n');
}

function locateHsgBlock(css) {
  const cssLines = css.split('\n').map((line) => line.trimEnd());
  const startIndex = cssLines.findIndex((line) => HSG_START_LINE.test(line));
  const endIndex = cssLines.findIndex((line) => HSG_END_LINE.test(line));
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('custom.css: the HSG START or HSG END marker is missing');
  }
  if (endIndex < startIndex) {
    throw new Error('custom.css: HSG END comes before HSG START');
  }
  const first = HSG_BANNER_LINE.test(cssLines[startIndex - 1] ?? '')
    ? startIndex - 1
    : startIndex;
  const last = HSG_BANNER_LINE.test(cssLines[endIndex + 1] ?? '')
    ? endIndex + 1
    : endIndex;
  return { cssLines, first, last };
}

/**
 * Warnings about the rebuilt custom.css (empty = all good):
 * - SLSP's file is not balanced → the HSG block would land inside an open block (this broke the mobile layout once)
 * - HSG edited the SLSP area of custom.css → the rebuild replaces it with SLSP's version
 * - the result is not balanced
 * `previousSlspCss` is undefined on the first sync.
 */
export function checkCustomCss({
  previousSlspCss,
  baseCss,
  slspCss,
  resultCss,
}) {
  const warnings = [];
  const slspDepth = cssBraceDepth(slspCss);
  if (slspDepth !== 0) {
    warnings.push(
      `SLSP's custom.css is not balanced (${slspDepth > 0 ? `${slspDepth} unclosed \`{\`` : `${-slspDepth} extra \`}\``}) – the HSG block ends up inside that block or after a stray brace. Check the end of the SLSP part.`,
    );
  }
  if (previousSlspCss !== undefined) {
    const { added, removed } = diffCssLines(
      previousSlspCss,
      cssBeforeHsgBlock(baseCss),
    );
    if (added.length > 0 || removed.length > 0) {
      warnings.push(
        `HSG edits in the SLSP area of custom.css are dropped by the rebuild (${added.length} line(s) added, ${removed.length} removed compared to the previous SLSP version). Move them into the HSG block if they are still needed:\n${[
          ...added.slice(0, 10).map((line) => `  + ${line}`),
          ...removed.slice(0, 10).map((line) => `  - ${line}`),
        ].join('\n')}`,
      );
    }
  }
  const depthBeforeHsgBlock = cssBraceDepth(cssBeforeHsgBlock(resultCss));
  const resultDepth = cssBraceDepth(resultCss);
  if (depthBeforeHsgBlock !== 0 || resultDepth !== 0) {
    warnings.push(
      `The rebuilt custom.css is not balanced: depth ${depthBeforeHsgBlock} before HSG START, ${resultDepth} at the end (both must be 0).`,
    );
  }
  return warnings;
}

/** Non-empty lines that only exist in one of the two versions – good enough to show what was edited. */
export function diffCssLines(oldCss, newCss) {
  const significantLines = (css) =>
    css
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '');
  const oldLines = significantLines(oldCss);
  const newLines = significantLines(newCss);
  return {
    added: newLines.filter((line) => !oldLines.includes(line)),
    removed: oldLines.filter((line) => !newLines.includes(line)),
  };
}

/** SLSP's custom.css followed by the HSG block, separated by one blank line. */
export function buildCustomCss(slspCss, hsgBlock) {
  return `${slspCss.trimEnd()}\n\n${hsgBlock.trimEnd()}\n`;
}

/**
 * Number of `{` still open at the end of the CSS (0 = balanced, negative = too many `}`).
 * Comments and quoted strings are skipped, so braces in them don't count.
 */
export function cssBraceDepth(css) {
  let depth = 0;
  let quote = null;
  for (let index = 0; index < css.length; index++) {
    const char = css[index];
    if (quote) {
      if (char === '\\') {
        index++;
      } else if (char === quote) {
        quote = null;
      }
    } else if (char === '/' && css[index + 1] === '*') {
      const commentEnd = css.indexOf('*/', index + 2);
      if (commentEnd === -1) {
        break;
      }
      index = commentEnd + 1;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '{') {
      depth++;
    } else if (char === '}') {
      depth--;
    }
  }
  return depth;
}

// "us" = the base branch (HSG), "them" = slsp-upstream (SLSP); codes from `git status --porcelain`
const CONFLICT_DESCRIPTIONS = {
  UU: 'changed by HSG and SLSP',
  AA: 'added by HSG and SLSP',
  DU: "deleted by HSG, changed by SLSP – the file is back with SLSP's version; delete it again if HSG still doesn't want it",
  UD: "changed by HSG, deleted by SLSP – HSG's version is kept; delete it unless the HSG change is still needed",
  AU: 'added by HSG, conflicting with an SLSP change (e.g. a rename)',
  UA: 'added by SLSP, conflicting with an HSG change (e.g. a rename)',
  DD: 'deleted on both sides (e.g. renamed differently) – check where the file went',
};

/**
 * Turns `git status --porcelain` output into conflicted files with a hint what to do.
 * `hasConflictMarkers(file)` tells whether git wrote markers – binary files get none.
 */
export function describeConflicts(porcelainStatus, hasConflictMarkers) {
  return porcelainStatus
    .split('\n')
    .map((line) => ({ code: line.slice(0, 2), file: line.slice(3) }))
    .filter(({ code }) => code in CONFLICT_DESCRIPTIONS)
    .map(({ code, file }) => {
      let description = CONFLICT_DESCRIPTIONS[code];
      if (code === 'UU' || code === 'AA') {
        description += hasConflictMarkers(file)
          ? ' – resolve the conflict markers'
          : ` – no conflict markers (binary?): HSG's version was kept, take over SLSP's change by hand (\`git checkout ${VENDOR_BRANCH} -- ${file}\`)`;
      }
      return { file, description };
    });
}

export function buildReport({
  slspCommit,
  previousSlspSha,
  slspCommitLog,
  changedFiles,
  conflicts,
  duplicateHooks,
  hookCheckNote,
  deviatingSlspFiles,
  customCssWarnings,
}) {
  const list = (items, emptyText) =>
    items.length > 0
      ? items.map((item) => `- ${item}`).join('\n')
      : `_${emptyText}_`;
  const range = previousSlspSha
    ? `\`${previousSlspSha.slice(0, 7)}\` → \`${slspCommit.sha.slice(0, 7)}\``
    : `\`${slspCommit.sha.slice(0, 7)}\``;

  return `# SLSP sync: ${slspCommit.subject}

SLSP version ${range} merged with our HSG changes (3-way merge via branch \`${VENDOR_BRANCH}\`).
\`${CUSTOM_CSS_FILE}\` is not merged but rebuilt: SLSP's file + our HSG block (\`HSG START\` … \`HSG END\`).

> **Merge this PR with "Create a merge commit"** – squash or rebase breaks the next sync.

## Conflicts

${conflicts.length > 0 ? 'Committed as they are – resolve them on this branch before merging:\n\n' : ''}${list(
    conflicts.map(({ file, description }) => `\`${file}\`: ${description}`),
    'none',
  )}

## custom.css

${list(customCssWarnings, 'rebuilt without problems – balanced braces, no HSG edits in the SLSP area')}

## Hooks used by more than one component

Only one component per hook – the last entry wins, the others are never shown.
${hookCheckNote ? `\n> ${hookCheckNote}\n` : ''}
${list(
  duplicateHooks.map(
    ({ hook, components }) => `\`${hook}\`: ${components.join(', ')}`,
  ),
  'none',
)}

## SLSP component files that differ from SLSP

Expected: none. Anything listed here is an HSG change in an SLSP file (or editor drift) and is kept by every sync.

${list(
  deviatingSlspFiles.map((file) => `\`${file}\``),
  'none',
)}

## SLSP commits

${list(slspCommitLog, 'no commit list (first sync or unknown previous version)')}

## Files changed by SLSP

${list(
  changedFiles.map((file) => `\`${file}\``),
  'no file changes in src/',
)}

## Review checklist

- [ ] conflicts resolved, no conflict markers left
- [ ] CI green (format, lint, \`test:hsg\`, build)
- [ ] changed SLSP features checked in the test view (\`npm run start:proxy\`)
- [ ] new label keys / npm dependencies of SLSP components handled
`;
}

// ---------- git helpers ----------

function git(
  args,
  { cwd = process.cwd(), env = process.env, allowFailure = false } = {},
) {
  try {
    return execFileSync('git', args, {
      cwd,
      env,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    if (allowFailure) {
      return null;
    }
    // stderr of git is more helpful than the stack trace
    throw new Error(
      `git ${args[0]} failed: ${error.stderr?.trim() || error.message}`,
    );
  }
}

function log(message) {
  console.log(`${LOG_PREFIX} ${message}`);
}

function gh(args) {
  try {
    return execFileSync('gh', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    throw new Error(
      `gh ${args.slice(0, 2).join(' ')} failed: ${error.stderr?.trim() || error.message}`,
    );
  }
}

/** Step output and job summary for the GitHub workflow – no-ops when run locally. */
function writeWorkflowResult({ synced, syncSha, summary }) {
  if (process.env.GITHUB_OUTPUT) {
    const outputs = [
      `synced=${synced}`,
      ...(syncSha ? [`sha=${syncSha}`] : []),
    ];
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${outputs.join('\n')}\n`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  }
}

function lines(output) {
  return output.split('\n').filter(Boolean);
}

function resolveCommit(reference, options = {}) {
  return git(['rev-parse', '--verify', '--quiet', `${reference}^{commit}`], {
    ...options,
    allowFailure: true,
  });
}

function isAncestor(ancestor, descendant) {
  return (
    git(['merge-base', '--is-ancestor', ancestor, descendant], {
      allowFailure: true,
    }) !== null
  );
}

/** Passes the token as HTTP header via env, so it never shows up in URLs, git config or logs. */
function slspCloneEnvironment() {
  const environment = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  const token = process.env.SLSP_REPO_TOKEN;
  if (!token) {
    return environment;
  }
  const basicAuth = Buffer.from(`x-access-token:${token}`).toString('base64');
  return {
    ...environment,
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basicAuth}`,
  };
}

/** Clones the SLSP repo, resolves `ref` and makes the SLSP commit available in our repo. */
function fetchSlspCommit(workDirectory, { ref, slspRepo }) {
  const cloneDirectory = path.join(workDirectory, 'slsp');
  const source = slspRepo
    ? path.resolve(slspRepo)
    : `https://github.com/${SLSP_REPO}.git`;
  log(`cloning ${slspRepo ? source : SLSP_REPO}`);
  // full clone: the commit list for the report needs the history (the repo is small)
  try {
    // cwd outside our repo: its config (e.g. the auth header of actions/checkout) must not mix in
    git(['clone', '--quiet', '--no-checkout', source, cloneDirectory], {
      cwd: workDirectory,
      env: slspCloneEnvironment(),
    });
  } catch (error) {
    const hint =
      !slspRepo && !process.env.SLSP_REPO_TOKEN
        ? ' – the SLSP repo is private: set SLSP_REPO_TOKEN (in the workflow: repository secret SLSP_REPO_TOKEN)'
        : '';
    throw new Error(`${error.message}${hint}`);
  }
  // branches only exist as origin/<name> in a fresh clone; tags and SHAs resolve directly
  const sha =
    resolveCommit(`origin/${ref}`, { cwd: cloneDirectory }) ??
    resolveCommit(ref, { cwd: cloneDirectory });
  if (!sha) {
    throw new Error(`SLSP ref "${ref}" not found`);
  }
  // the vendor tree is built from SLSP's own git objects – byte-identical, no line-ending or filter surprises
  git(['fetch', '--quiet', '--no-tags', cloneDirectory, sha]);
  return {
    cloneDirectory,
    sha,
    subject: git(['log', '-1', '--format=%s', sha], { cwd: cloneDirectory }),
  };
}

/**
 * Creates a vendor commit whose `src/` is exactly SLSP's `customModule-main/src/` (minus excluded files).
 * Uses a temporary index, so neither the working tree nor HEAD is touched. Does not move any branch.
 */
function createVendorCommit(workDirectory, { parentSha, slspCommit }) {
  const sourceTree = `${slspCommit.sha}:${SLSP_SOURCE_DIR}`;
  if (
    !git(['rev-parse', '--verify', '--quiet', sourceTree], {
      allowFailure: true,
    })
  ) {
    throw new Error(
      `${SLSP_SOURCE_DIR} not found in the SLSP repo – did SLSP change the folder structure?`,
    );
  }
  const environment = {
    ...process.env,
    GIT_INDEX_FILE: path.join(workDirectory, 'vendor-index'),
  };
  git(['read-tree', `--prefix=${TARGET_DIR}/`, sourceTree], {
    env: environment,
  });
  for (const excludedPath of EXCLUDED_PATHS) {
    git(['update-index', '--force-remove', excludedPath], { env: environment });
  }
  const treeSha = git(['write-tree'], { env: environment });
  const message = `${slspCommit.subject}\n\nSLSP version taken over by scripts/slsp-sync.mjs.\n\n${SLSP_COMMIT_TRAILER}: ${slspCommit.sha}`;
  const parentArguments = parentSha ? ['-p', parentSha] : [];
  return git(['commit-tree', treeSha, ...parentArguments, '-m', message]);
}

function moveVendorBranch(newSha, expectedOldSha) {
  // the expected old value guards against a concurrent change of the branch
  git([
    'update-ref',
    `refs/heads/${VENDOR_BRANCH}`,
    newSha,
    expectedOldSha ?? '',
  ]);
}

function readLastSyncedSlspSha(vendorSha) {
  const trailer = git([
    'log',
    '-1',
    `--format=%(trailers:key=${SLSP_COMMIT_TRAILER},valueonly)`,
    vendorSha,
  ]);
  if (!trailer) {
    throw new Error(
      `newest ${VENDOR_BRANCH} commit has no "${SLSP_COMMIT_TRAILER}:" trailer`,
    );
  }
  return trailer;
}

/**
 * Brings the local vendor branch in line with origin, so a stale local copy can't become the merge base.
 * Returns the vendor commit to build on.
 */
function syncVendorBranchWithOrigin() {
  const localSha = resolveCommit(`refs/heads/${VENDOR_BRANCH}`);
  const remoteSha = resolveCommit(`refs/remotes/origin/${VENDOR_BRANCH}`);
  if (!localSha && !remoteSha) {
    throw new Error(
      `branch ${VENDOR_BRANCH} not found locally or on origin – run --init first`,
    );
  }
  if (!remoteSha) {
    log(
      `warning: ${VENDOR_BRANCH} is not on origin yet – using the local branch (fine before the baseline is pushed)`,
    );
    return localSha;
  }
  // missing, equal or behind: take origin's version
  if (!localSha || isAncestor(localSha, remoteSha)) {
    moveVendorBranch(remoteSha, localSha);
    return remoteSha;
  }
  throw new Error(
    `local ${VENDOR_BRANCH} has commits that are not on origin (unpushed or diverged). ` +
      `Reset it to origin: git branch -f ${VENDOR_BRANCH} origin/${VENDOR_BRANCH}`,
  );
}

// ---------- commands ----------

function init(workDirectory, options) {
  if (resolveCommit(`refs/heads/${VENDOR_BRANCH}`)) {
    throw new Error(
      `branch ${VENDOR_BRANCH} already exists – --init is only for the one-time baseline`,
    );
  }
  const remoteBranch = git(['ls-remote', '--heads', 'origin', VENDOR_BRANCH], {
    allowFailure: true,
  });
  if (remoteBranch) {
    throw new Error(
      `branch ${VENDOR_BRANCH} already exists on origin – --init is only for the one-time baseline`,
    );
  }

  const slspCommit = fetchSlspCommit(workDirectory, options);
  const vendorSha = createVendorCommit(workDirectory, {
    parentSha: undefined,
    slspCommit,
  });
  moveVendorBranch(vendorSha, undefined);

  log(
    `created ${VENDOR_BRANCH} at ${vendorSha.slice(0, 7)} (SLSP ${slspCommit.sha.slice(0, 7)} "${slspCommit.subject}")`,
  );
  log(
    'next: push it and record the baseline in develop with a merge commit (no file changes):',
  );
  log(`  git push origin ${VENDOR_BRANCH}`);
  log(
    `  git switch -c chore/slsp-baseline-merge origin/develop && git merge -s ours --allow-unrelated-histories ${VENDOR_BRANCH}`,
  );
}

function sync(workDirectory, options) {
  const pullRequestBase = options.push
    ? pullRequestBaseBranch(options.base)
    : undefined;
  // a previous sync branch may contain conflict resolutions that haven't been pushed yet
  if (resolveCommit(`refs/heads/${SYNC_BRANCH}`)) {
    throw new Error(
      `branch ${SYNC_BRANCH} already exists – finish or push its work, then delete it: git branch -D ${SYNC_BRANCH}`,
    );
  }
  // stale local refs would give a wrong merge base or a misleading error
  log('fetching origin');
  // --prune: a deleted remote slsp-sync (auto-deleted after merge) must not linger as a stale lease value
  git(['fetch', '--quiet', '--prune', 'origin']);
  if (options.push) {
    // a new run would overwrite the open PR's branch, including conflict resolutions
    const openPullRequest = gh([
      'pr',
      'list',
      '--head',
      SYNC_BRANCH,
      '--state',
      'open',
      '--json',
      'url',
      '--jq',
      '.[0].url // empty',
    ]);
    if (openPullRequest) {
      throw new Error(
        `a sync PR is still open: ${openPullRequest} – merge or close it first`,
      );
    }
  }
  const previousVendorSha = syncVendorBranchWithOrigin();
  if (!resolveCommit(options.base)) {
    throw new Error(`base ${options.base} not found`);
  }
  // without this link git has no merge base and everything conflicts
  if (!isAncestor(previousVendorSha, options.base)) {
    const lastMergedVendorSha = git(
      ['merge-base', previousVendorSha, options.base],
      { allowFailure: true },
    );
    if (!lastMergedVendorSha) {
      throw new Error(
        `${VENDOR_BRANCH} is not merged into ${options.base} at all – the baseline merge is missing (see scripts/README.md).`,
      );
    }
    throw new Error(
      `${VENDOR_BRANCH} (${previousVendorSha.slice(0, 7)}) has SLSP versions that are not merged into ${options.base}. ` +
        'Either the last sync PR is still open, or it was squashed/rebased (sync PRs need a merge commit), ' +
        'or it was closed without merging. If it was closed on purpose, reset the vendor branch: ' +
        `git push --force-with-lease=${VENDOR_BRANCH}:${previousVendorSha} origin ${lastMergedVendorSha}:refs/heads/${VENDOR_BRANCH} && ` +
        `git branch -f ${VENDOR_BRANCH} ${lastMergedVendorSha}`,
    );
  }

  const previousSlspSha = readLastSyncedSlspSha(previousVendorSha);
  const slspCommit = fetchSlspCommit(workDirectory, options);
  if (slspCommit.sha === previousSlspSha) {
    const message = `nothing to sync – ${VENDOR_BRANCH} already has SLSP ${slspCommit.sha.slice(0, 7)} "${slspCommit.subject}"`;
    log(message);
    writeWorkflowResult({ synced: false, summary: message });
    return;
  }

  const vendorSha = createVendorCommit(workDirectory, {
    parentSha: previousVendorSha,
    slspCommit,
  });
  // the branch moves now so conflict markers read "slsp-upstream"; it moves back if anything below fails
  moveVendorBranch(vendorSha, previousVendorSha);
  const worktreeDirectory = path.join(workDirectory, 'sync-worktree');
  // read before the merge, for the push lease
  const remoteSyncSha =
    resolveCommit(`refs/remotes/origin/${SYNC_BRANCH}`) ?? '';
  let reportFile;
  let report;
  try {
    const knownPreviousSlspSha = resolveCommit(previousSlspSha, {
      cwd: slspCommit.cloneDirectory,
    });
    const slspCommitLog = knownPreviousSlspSha
      ? lines(
          git(
            [
              'log',
              '--format=%h %ad %s',
              '--date=short',
              `${previousSlspSha}..${slspCommit.sha}`,
            ],
            { cwd: slspCommit.cloneDirectory },
          ),
        )
      : [];
    const changedFiles = lines(
      git(['diff', '--name-status', previousVendorSha, vendorSha]),
    ).map((line) => line.replace(/\t/g, ' '));

    git([
      'worktree',
      'add',
      '--quiet',
      '-b',
      SYNC_BRANCH,
      worktreeDirectory,
      options.base,
    ]);
    const mergeMessage = `Merge SLSP ${slspCommit.subject} (${slspCommit.sha.slice(0, 7)})`;
    const merged =
      git(
        ['merge', '--no-ff', '--no-edit', '-m', mergeMessage, VENDOR_BRANCH],
        {
          cwd: worktreeDirectory,
          allowFailure: true,
        },
      ) !== null;
    let conflicts = [];
    if (!merged) {
      const hasConflictMarkers = (file) => {
        const filePath = path.join(worktreeDirectory, file);
        return (
          fs.existsSync(filePath) &&
          /^<{7} /m.test(fs.readFileSync(filePath, 'latin1'))
        );
      };
      conflicts = describeConflicts(
        git(['status', '--porcelain=v1', '--untracked-files=no'], {
          cwd: worktreeDirectory,
        }),
        hasConflictMarkers,
      );
      if (conflicts.length === 0) {
        throw new Error(
          'git merge failed without conflicts – check the repository state',
        );
      }
    }

    // SLSP appends to the end of custom.css, where our block sits too – a 3-way merge conflicts every time
    const slspCss = git(['show', `${VENDOR_BRANCH}:${CUSTOM_CSS_FILE}`]);
    const baseCss = git(['show', `${options.base}:${CUSTOM_CSS_FILE}`]);
    const previousSlspCss =
      git(['show', `${previousVendorSha}:${CUSTOM_CSS_FILE}`], {
        allowFailure: true,
      }) ?? undefined;
    const rebuiltCss = buildCustomCss(slspCss, extractHsgBlock(baseCss));
    const customCssPath = path.join(worktreeDirectory, CUSTOM_CSS_FILE);
    const customCssChanged =
      !merged || fs.readFileSync(customCssPath, 'utf8') !== rebuiltCss;
    fs.writeFileSync(customCssPath, rebuiltCss);
    conflicts = conflicts.filter(({ file }) => file !== CUSTOM_CSS_FILE);
    const customCssWarnings = checkCustomCss({
      previousSlspCss,
      baseCss,
      slspCss,
      resultCss: rebuiltCss,
    });

    if (!merged) {
      // conflicts are resolved by a human in the PR, so they are committed as they are
      git(['add', '--all'], { cwd: worktreeDirectory });
      git(
        [
          'commit',
          '--quiet',
          '-m',
          mergeMessage,
          ...(conflicts.length > 0
            ? [
                '-m',
                `Conflicts (resolve in the PR):\n${conflicts.map(({ file }) => file).join('\n')}`,
              ]
            : []),
        ],
        { cwd: worktreeDirectory },
      );
    } else if (customCssChanged) {
      git(['add', CUSTOM_CSS_FILE], { cwd: worktreeDirectory });
      git(['commit', '--quiet', '--amend', '--no-edit'], {
        cwd: worktreeDirectory,
      });
    }

    const mappingPath = path.join(worktreeDirectory, MAPPING_FILE);
    const mappingConflicted = conflicts.some(
      ({ file }) => file === MAPPING_FILE,
    );
    const duplicateHooks = fs.existsSync(mappingPath)
      ? findDuplicateHooks(
          findHookMappings(fs.readFileSync(mappingPath, 'utf8')),
        )
      : [];
    let hookCheckNote;
    if (!fs.existsSync(mappingPath)) {
      hookCheckNote = `Not checked: ${MAPPING_FILE} is missing.`;
    } else if (mappingConflicted) {
      hookCheckNote =
        'The mapping file has conflicts – both sides were checked. Check again after resolving.';
    }
    const deviatingSlspFiles = lines(
      git(
        [
          'diff',
          '--name-only',
          VENDOR_BRANCH,
          'HEAD',
          '--',
          ':(glob)src/app/slsp-*/**',
        ],
        { cwd: worktreeDirectory },
      ),
    );

    report = buildReport({
      slspCommit,
      previousSlspSha,
      slspCommitLog,
      changedFiles,
      conflicts,
      duplicateHooks,
      hookCheckNote,
      deviatingSlspFiles,
      customCssWarnings,
    });
    reportFile = options.report
      ? path.resolve(options.report)
      : path.join(os.tmpdir(), 'slsp-sync-report.md');
    fs.writeFileSync(reportFile, report);

    log(
      `merged into ${SYNC_BRANCH} (from ${options.base}): ${conflicts.length} conflict(s), ${duplicateHooks.length} duplicate hook(s)`,
    );
    log(`report: ${reportFile}`);
    log(`review: git diff ${options.base}...${SYNC_BRANCH}`);

    if (options.push) {
      // atomic: both branches or none. The lease makes sure nobody pushed to slsp-sync in the meantime.
      git([
        'push',
        '--quiet',
        '--atomic',
        `--force-with-lease=refs/heads/${SYNC_BRANCH}:${remoteSyncSha}`,
        'origin',
        `refs/heads/${VENDOR_BRANCH}:refs/heads/${VENDOR_BRANCH}`,
        `refs/heads/${SYNC_BRANCH}:refs/heads/${SYNC_BRANCH}`,
      ]);
      log(`pushed ${VENDOR_BRANCH} and ${SYNC_BRANCH}`);
    }
  } catch (error) {
    // leave the repo as before the run, so it can simply be started again
    // (the worktree has to go before its branch can be deleted)
    moveVendorBranch(previousVendorSha, vendorSha);
    git(['worktree', 'remove', '--force', worktreeDirectory], {
      allowFailure: true,
    });
    git(['branch', '-D', SYNC_BRANCH], { allowFailure: true });
    throw error;
  } finally {
    git(['worktree', 'remove', '--force', worktreeDirectory], {
      allowFailure: true,
    });
  }

  // before the PR is opened: if that fails, the build still runs and the report stays in the job summary
  writeWorkflowResult({
    synced: true,
    syncSha: git(['rev-parse', `refs/heads/${SYNC_BRANCH}`]),
    summary: report,
  });

  if (options.push) {
    // after a successful push there is nothing to roll back – on failure, the PR can be opened by hand
    const title = `SLSP sync: ${slspCommit.subject}`;
    try {
      const pullRequestUrl = gh([
        'pr',
        'create',
        '--base',
        pullRequestBase,
        '--head',
        SYNC_BRANCH,
        '--title',
        title,
        '--body-file',
        reportFile,
      ]);
      log(`pull request: ${pullRequestUrl}`);
    } catch (error) {
      // no SLSP subject in the command: quotes or $ in it would break the pasted shell command
      throw new Error(
        `${error.message}\nBranches are pushed – open the PR by hand (the report is also in the workflow's job summary): ` +
          `gh pr create --base ${pullRequestBase} --head ${SYNC_BRANCH} --title 'SLSP sync' --body-file ${reportFile}`,
      );
    }
  }
}

function main() {
  const options = parseArguments(process.argv.slice(2));
  const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'slsp-sync-'));
  try {
    if (options.init) {
      init(workDirectory, options);
    } else {
      sync(workDirectory, options);
    }
  } finally {
    fs.rmSync(workDirectory, { recursive: true, force: true });
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    main();
  } catch (error) {
    console.error(`${LOG_PREFIX} ERROR: ${error.message}`);
    process.exit(1);
  }
}
