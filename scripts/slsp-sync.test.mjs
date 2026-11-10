// Tests for the pure functions of slsp-sync.mjs – run with `npm run test:scripts` (Node's built-in test runner).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildReport,
  describeConflicts,
  findDuplicateHooks,
  findHookMappings,
  parseArguments,
  pullRequestBaseBranch,
} from './slsp-sync.mjs';

describe('parseArguments', () => {
  it('uses defaults for a normal sync', () => {
    assert.deepEqual(parseArguments([]), {
      init: false,
      ref: 'main',
      base: 'origin/develop',
      slspRepo: undefined,
      report: undefined,
      push: false,
    });
  });

  it('reads all options', () => {
    const options = parseArguments([
      '--ref',
      'abc123',
      '--base',
      'develop',
      '--slsp-repo',
      '../slsp',
      '--report',
      'report.md',
      '--push',
    ]);
    assert.deepEqual(options, {
      init: false,
      ref: 'abc123',
      base: 'develop',
      slspRepo: '../slsp',
      report: 'report.md',
      push: true,
    });
  });

  it('requires an explicit ref for --init', () => {
    assert.throws(() => parseArguments(['--init']), /--init needs --ref/);
    assert.equal(parseArguments(['--init', '--ref', 'abc123']).init, true);
  });

  it('does not push the baseline', () => {
    assert.throws(
      () => parseArguments(['--init', '--ref', 'abc123', '--push']),
      /--init cannot be combined with --push/,
    );
  });

  it('rejects unknown arguments and missing values', () => {
    assert.throws(() => parseArguments(['--dry-run']), /Unknown argument/);
    assert.throws(() => parseArguments(['--ref']), /needs a value/);
    assert.throws(() => parseArguments(['--ref', '--init']), /needs a value/);
  });
});

describe('pullRequestBaseBranch', () => {
  it('turns a remote branch into the PR base', () => {
    assert.equal(pullRequestBaseBranch('origin/develop'), 'develop');
    assert.equal(pullRequestBaseBranch('origin/release/2026'), 'release/2026');
  });

  it('rejects local branches and SHAs', () => {
    assert.throws(() => pullRequestBaseBranch('develop'), /--push needs/);
    assert.throws(() => pullRequestBaseBranch('8a33498'), /--push needs/);
  });
});

describe('findHookMappings', () => {
  const mappingSource = `
export const selectorComponentMap = new Map<string, any>([
// this module is for testing
//['nde-base-request-form-top', SlspHostcomponentTesterComponent],
['nde-view-it-card-top', SlspTranslatePublicnotesComponent],
    ['nde-app-layout-before',SlspTopbarMessageComponent],
// //['nde-language-selector-presenter-after', SlspChangeLanguageOrderComponent],
['nde-back-to-top-after', HsgHostStoreSearchComponent]
]);`;

  it('finds active entries and ignores commented-out ones', () => {
    assert.deepEqual(findHookMappings(mappingSource), [
      {
        hook: 'nde-view-it-card-top',
        component: 'SlspTranslatePublicnotesComponent',
      },
      {
        hook: 'nde-app-layout-before',
        component: 'SlspTopbarMessageComponent',
      },
      {
        hook: 'nde-back-to-top-after',
        component: 'HsgHostStoreSearchComponent',
      },
    ]);
  });
});

describe('findDuplicateHooks', () => {
  it('reports hooks with more than one component', () => {
    const duplicates = findDuplicateHooks([
      {
        hook: 'nde-requests-after',
        component: 'SlspRequestSectionArrangementComponent',
      },
      { hook: 'nde-view-it-after', component: 'HsgReportBrokenLinkComponent' },
      { hook: 'nde-requests-after', component: 'HsgHostStoreSearchComponent' },
    ]);
    assert.deepEqual(duplicates, [
      {
        hook: 'nde-requests-after',
        components: [
          'SlspRequestSectionArrangementComponent',
          'HsgHostStoreSearchComponent',
        ],
      },
    ]);
  });

  it('ignores the same entry twice (both sides of a conflict)', () => {
    const duplicates = findDuplicateHooks([
      { hook: 'nde-view-it-after', component: 'HsgReportBrokenLinkComponent' },
      { hook: 'nde-view-it-after', component: 'HsgReportBrokenLinkComponent' },
    ]);
    assert.deepEqual(duplicates, []);
  });

  it('returns nothing when every hook is used once', () => {
    assert.deepEqual(
      findDuplicateHooks([
        {
          hook: 'nde-view-it-after',
          component: 'HsgReportBrokenLinkComponent',
        },
      ]),
      [],
    );
  });
});

describe('buildReport', () => {
  const baseInput = {
    slspCommit: { sha: 'bbbbbbbbbbbb', subject: 'Sprint 11 / 26' },
    previousSlspSha: 'aaaaaaaaaaaa',
    slspCommitLog: ['bbbbbbb 2026-11-20 Sprint 11 / 26'],
    changedFiles: ['M src/app/slsp-loan-item/slsp-loan-item.component.ts'],
    conflicts: [],
    duplicateHooks: [],
    deviatingSlspFiles: [],
  };

  it('contains version range, commits, changed files and the merge-commit reminder', () => {
    const report = buildReport(baseInput);
    assert.match(report, /^# SLSP sync: Sprint 11 \/ 26/);
    assert.match(report, /`aaaaaaa` → `bbbbbbb`/);
    assert.match(report, /- bbbbbbb 2026-11-20 Sprint 11 \/ 26/);
    assert.match(
      report,
      /- `M src\/app\/slsp-loan-item\/slsp-loan-item.component.ts`/,
    );
    assert.match(report, /Create a merge commit/);
  });

  it('lists conflicts, duplicate hooks and deviating SLSP files', () => {
    const report = buildReport({
      ...baseInput,
      conflicts: [
        {
          file: 'src/app/custom1-module/customComponentMappings.ts',
          description: 'changed by HSG and SLSP',
        },
      ],
      duplicateHooks: [{ hook: 'nde-requests-after', components: ['A', 'B'] }],
      deviatingSlspFiles: [
        'src/app/slsp-loan-item/slsp-loan-item.component.html',
      ],
    });
    assert.match(report, /Committed as they are/);
    assert.match(
      report,
      /- `src\/app\/custom1-module\/customComponentMappings.ts`: changed by HSG and SLSP/,
    );
    assert.match(report, /- `nde-requests-after`: A, B/);
    assert.match(
      report,
      /- `src\/app\/slsp-loan-item\/slsp-loan-item.component.html`/,
    );
  });

  it('shows a note when the hook check is limited', () => {
    const report = buildReport({
      ...baseInput,
      hookCheckNote: 'The mapping file has conflicts',
    });
    assert.match(report, /> The mapping file has conflicts/);
  });

  it('says "none" for empty sections', () => {
    const report = buildReport({
      ...baseInput,
      slspCommitLog: [],
      changedFiles: [],
    });
    assert.match(report, /## Conflicts\n\n_none_/);
    assert.match(report, /no commit list/);
    assert.match(report, /no file changes in src\//);
  });
});

describe('describeConflicts', () => {
  it('returns conflicted files with a hint and ignores normal changes', () => {
    const status = [
      'UU src/app/custom1-module/customComponentMappings.ts',
      'DU src/assets/homepage/homepage_fr.html',
      'UD src/app/slsp-old/slsp-old.component.ts',
      'M  src/app/slsp-loan-item/slsp-loan-item.component.ts',
      'A  src/app/slsp-new-feature/slsp-new-feature.component.ts',
    ].join('\n');
    const conflicts = describeConflicts(status, () => true);
    assert.deepEqual(
      conflicts.map(({ file }) => file),
      [
        'src/app/custom1-module/customComponentMappings.ts',
        'src/assets/homepage/homepage_fr.html',
        'src/app/slsp-old/slsp-old.component.ts',
      ],
    );
    assert.match(
      conflicts[0].description,
      /changed by HSG and SLSP – resolve the conflict markers/,
    );
    assert.match(conflicts[1].description, /deleted by HSG, changed by SLSP/);
    assert.match(conflicts[2].description, /changed by HSG, deleted by SLSP/);
  });

  it('warns when a conflicted file has no markers (binary)', () => {
    const [conflict] = describeConflicts(
      'UU src/assets/images/library-logo.png',
      () => false,
    );
    assert.match(conflict.description, /no conflict markers/);
    assert.match(
      conflict.description,
      /git checkout slsp-upstream -- src\/assets\/images\/library-logo.png/,
    );
  });
});
