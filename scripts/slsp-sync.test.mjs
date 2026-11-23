// Tests for the pure functions of slsp-sync.mjs – run with `npm run test:scripts` (Node's built-in test runner).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildCustomCss,
  buildReport,
  checkCustomCss,
  cssBeforeHsgBlock,
  cssBraceDepth,
  describeConflicts,
  diffCssLines,
  extractHsgBlock,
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

const HSG_BLOCK = [
  '/*****************************************************/',
  '/*===================== HSG START ===================*/',
  '/*****************************************************/',
  '',
  ':root { --slsp-color-primary: #00802f; }',
  '',
  '/*****************************************************/',
  '/*===================== HSG END =====================*/',
  '/*****************************************************/',
  '',
].join('\n');

describe('extractHsgBlock', () => {
  it('returns the block from the banner above HSG START to the banner below HSG END', () => {
    const css = `a { color: red; }\n\n${HSG_BLOCK}`;
    assert.equal(extractHsgBlock(css), HSG_BLOCK);
  });

  it('does not copy anything after HSG END (stray closing brace)', () => {
    const css = `@media print {\n  a { color: red; }\n\n${HSG_BLOCK}\n}\n`;
    assert.equal(extractHsgBlock(css), HSG_BLOCK);
  });

  it('works without a trailing newline and with CRLF line endings', () => {
    const css = `a { color: red; }\r\n${HSG_BLOCK.replaceAll('\n', '\r\n').trimEnd()}`;
    assert.equal(extractHsgBlock(css), HSG_BLOCK);
  });

  it('throws when a marker is missing', () => {
    assert.throws(() => extractHsgBlock('a { color: red; }\n'), /missing/);
    assert.throws(
      () => extractHsgBlock(HSG_BLOCK.replace(/.*HSG END.*\n/, '')),
      /missing/,
    );
    assert.throws(
      () => extractHsgBlock(HSG_BLOCK.replace(/.*HSG START.*\n/, '')),
      /missing/,
    );
  });

  it('throws when HSG END comes before HSG START', () => {
    const [start, end] = [/.*HSG START.*/, /.*HSG END.*/].map(
      (pattern) => HSG_BLOCK.match(pattern)[0],
    );
    assert.throws(() => extractHsgBlock(`${end}\n${start}\n`), /before/);
  });
});

describe('buildCustomCss', () => {
  it('puts the HSG block after the SLSP css, separated by one blank line', () => {
    assert.equal(
      buildCustomCss('a { color: red; }\n', HSG_BLOCK),
      `a { color: red; }\n\n${HSG_BLOCK}`,
    );
  });

  it('adds the missing trailing newline and drops extra blank lines', () => {
    const expected = `a { color: red; }\n\n${HSG_BLOCK}`;
    assert.equal(buildCustomCss('a { color: red; }', HSG_BLOCK), expected);
    assert.equal(
      buildCustomCss('a { color: red; }\n\n\n', HSG_BLOCK),
      expected,
    );
  });

  it('is stable: extracting the block from the result gives the block back', () => {
    const css = buildCustomCss('a { color: red; }\n', HSG_BLOCK);
    assert.equal(extractHsgBlock(css), HSG_BLOCK);
  });
});

describe('cssBeforeHsgBlock', () => {
  it('returns the SLSP part without the HSG block', () => {
    const css = `a { color: red; }\n\n${HSG_BLOCK}`;
    assert.equal(cssBeforeHsgBlock(css).trim(), 'a { color: red; }');
  });

  it('throws without markers', () => {
    assert.throws(() => cssBeforeHsgBlock('a { color: red; }'), /missing/);
  });
});

describe('diffCssLines', () => {
  it('lists lines that only exist on one side and ignores blank lines and indentation', () => {
    const diff = diffCssLines(
      'a {\n  color: red;\n}\n\nb { top: 0; }',
      'a {\ncolor: red;\n}\nb { top: 0; }\nc { left: 0; }',
    );
    assert.deepEqual(diff, { added: ['c { left: 0; }'], removed: [] });
  });
});

describe('checkCustomCss', () => {
  const slspCss = 'a { color: red; }\n';
  const resultCss = buildCustomCss(slspCss, HSG_BLOCK);

  it('has no warnings when SLSP is balanced and nobody edited the SLSP area', () => {
    assert.deepEqual(
      checkCustomCss({
        previousSlspCss: slspCss,
        baseCss: resultCss,
        slspCss,
        resultCss,
      }),
      [],
    );
  });

  it('does not compare with the previous version on the first sync', () => {
    assert.deepEqual(
      checkCustomCss({
        previousSlspCss: undefined,
        baseCss: resultCss,
        slspCss,
        resultCss,
      }),
      [],
    );
  });

  it('warns when SLSP css has an open block (the block would land inside it)', () => {
    const openCss = '@media print {\n a { color: red; }\n';
    const warnings = checkCustomCss({
      previousSlspCss: openCss,
      baseCss: buildCustomCss(openCss, HSG_BLOCK),
      slspCss: openCss,
      resultCss: buildCustomCss(openCss, HSG_BLOCK),
    });
    assert.equal(warnings.length, 2);
    assert.match(warnings[0], /SLSP's custom.css is not balanced \(1 unclosed/);
    assert.match(warnings[1], /depth 1 before HSG START/);
  });

  it('warns when HSG edited the SLSP area', () => {
    const editedBase = buildCustomCss(
      'a { color: red; }\nb { top: 0; }\n',
      HSG_BLOCK,
    );
    const warnings = checkCustomCss({
      previousSlspCss: slspCss,
      baseCss: editedBase,
      slspCss,
      resultCss,
    });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /dropped by the rebuild \(1 line\(s\) added/);
    assert.match(warnings[0], /\+ b \{ top: 0; \}/);
  });
});

describe('cssBraceDepth', () => {
  it('is 0 for balanced css', () => {
    assert.equal(cssBraceDepth('@media print { a { color: red; } }'), 0);
  });

  it('is positive when a block is still open', () => {
    assert.equal(cssBraceDepth('@media print {\n a { color: red; }\n'), 1);
  });

  it('is negative for a stray closing brace', () => {
    assert.equal(cssBraceDepth('a { color: red; }\n}\n'), -1);
  });

  it('ignores braces in comments', () => {
    assert.equal(cssBraceDepth('/* { { */ a { color: red; } /* } */'), 0);
    assert.equal(cssBraceDepth('a { /* unterminated { '), 1);
  });

  it('ignores braces in strings and handles escaped quotes', () => {
    assert.equal(cssBraceDepth('a { content: "{"; }'), 0);
    assert.equal(cssBraceDepth("a { content: '}'; }"), 0);
    assert.equal(cssBraceDepth('a { content: "\\"{"; }'), 0);
    assert.equal(
      cssBraceDepth('a { --i: url("data:image/svg+xml,%3Csvg%3E"); }'),
      0,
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
    customCssWarnings: [],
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

  it('shows css warnings', () => {
    const report = buildReport({
      ...baseInput,
      customCssWarnings: ['SLSP css is not balanced'],
    });
    assert.match(report, /## custom.css\n\n- SLSP css is not balanced/);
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
