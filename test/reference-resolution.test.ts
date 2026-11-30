import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { provideCompletions } from '../src/server/completions';
import { provideDefinition } from '../src/server/definition';
import { validateTextDocument } from '../src/server/diagnostics';
import { provideHover } from '../src/server/hover';
import { WorkspaceScanner } from '../src/server/workspace-scanner';

describe('feature reference resolution', () => {
  let workspace: string;
  let scanner: WorkspaceScanner;
  let caseFile: string;
  let runFile: string;

  beforeEach(() => {
    workspace = path.join(
      process.cwd(),
      'test',
      `.reference-resolution-${process.pid}-${Date.now()}`
    );
    fs.mkdirSync(path.join(workspace, 'testcase', 'Payments'), { recursive: true });
    fs.mkdirSync(path.join(workspace, 'testruns'), { recursive: true });
    fs.mkdirSync(path.join(workspace, 'artifacts'), { recursive: true });

    caseFile = path.join(workspace, 'testcase', 'Payments', 'Login.case.feature');
    fs.writeFileSync(caseFile, [
      '@testcase',
      'Feature: Login',
      '',
      '  @tc-02',
      '  Scenario: Login succeeds'
    ].join('\n'));

    runFile = path.join(workspace, 'testruns', 'Smoke.run.feature');
    fs.writeFileSync(runFile, [
      '@testrun @tr-01',
      'Feature: Smoke',
      '',
      '  Rule: Payments/Login.case.feature',
      '',
      '    @tc-02',
      '    Scenario: @tc-02'
    ].join('\n'));
    fs.writeFileSync(path.join(workspace, 'artifacts', 'Evidence.PNG'), 'evidence');

    scanner = new WorkspaceScanner(workspace);
    scanner.scanAll();
  });

  afterEach(() => {
    fs.rmSync(workspace, { recursive: true, force: true });
  });

  it.each([
    ['testrun', '.run.feature', 'Rule: PAYMENTS/LOGIN.CASE.FEATURE', '@TC-02'],
    ['testplan', '.plan.feature', 'Rule: SMOKE.RUN.FEATURE', '@TR-01'],
    ['bug', '.bug.feature', 'Rule: Payments/Login.Case.Feature', '@Tc-02']
  ])('resolves Rule references in %s diagnostics, definition and hover case-insensitively', (scope, extension, rule, tag) => {
    const rootTag = scope === 'testrun' ? '@testrun @tr-10'
      : scope === 'testplan' ? '@testplan @tp-10'
        : '@bug @bg-10';
    const lines = [
      rootTag,
      'Feature: Reference consumer',
      '',
      `  ${rule}`,
      '',
      `    @depends_on(${tag})`,
      '    Scenario: Referenced target'
    ];
    const file = path.join(workspace, `consumer${extension}`);
    const text = lines.join('\n');
    const document = TextDocument.create(pathToFileURL(file).href, 'gherkin', 1, text);
    scanner.scanSingleDocument(file, text);

    const targetDiagnostics = validateTextDocument(document, scanner)
      .filter(diagnostic => diagnostic.message.includes('Target reference not found'));
    expect(targetDiagnostics).toEqual([]);

    const dependencyLine = lines.findIndex(line => line.includes('@depends_on'));
    const tagCharacter = lines[dependencyLine].indexOf(tag);
    const position = { line: dependencyLine, character: tagCharacter + 2 };
    const definition = provideDefinition(document, position, scanner) as any;
    const hover = provideHover(document, position, scanner);
    const expectedFile = scope === 'testplan' ? runFile : caseFile;

    expect(definition?.uri).toBe(pathToFileURL(expectedFile).href);
    expect(JSON.stringify(hover?.contents)).toContain(scope === 'testplan' ? '@tr-01' : '@tc-02');
  });

  it('navigates and completes local run and attachment references', () => {
    const file = path.join(workspace, 'bugs', 'login.bug.feature');
    const lines = [
      '@bug @bg-11',
      'Feature: Broken login',
      '',
      '  Background:',
      '    * set run = smoke',
      '',
      '  Rule: Payments/Login.case.feature',
      '',
      '    @bg-11 @depends_on(@tc-02)',
      '    Scenario: Login is broken',
      '      * set attach = "ARTIFACTS/evidence.png"'
    ];
    const document = TextDocument.create(pathToFileURL(file).href, 'gherkin', 1, lines.join('\n'));

    const runDefinition = provideDefinition(document, { line: 4, character: 20 }, scanner) as any;
    const attachDefinition = provideDefinition(document, { line: 10, character: 39 }, scanner) as any;
    const runHover = provideHover(document, { line: 4, character: 20 }, scanner);
    const attachHover = provideHover(document, { line: 10, character: 39 }, scanner);

    expect(runDefinition?.uri).toBe(pathToFileURL(runFile).href);
    expect(attachDefinition?.uri).toBe(
      pathToFileURL(path.join(workspace, 'artifacts', 'Evidence.PNG')).href
    );
    expect(JSON.stringify(runHover?.contents)).toContain('Smoke.run.feature');
    expect(JSON.stringify(attachHover?.contents)).toContain('Evidence.PNG');

    const runCompletionLine = '    * set run = ';
    const runCompletionDoc = TextDocument.create(
      pathToFileURL(file).href,
      'gherkin',
      2,
      runCompletionLine
    );
    const runCompletions = provideCompletions(
      runCompletionDoc,
      { line: 0, character: runCompletionLine.length },
      scanner
    );
    expect(runCompletions.some(item => item.label === 'testruns/Smoke.run.feature')).toBe(true);
    expect(runCompletions.every(item => String(item.label).endsWith('.run.feature'))).toBe(true);

    const attachCompletionLine = '      * set attach = "art';
    const attachCompletionDoc = TextDocument.create(
      pathToFileURL(file).href,
      'gherkin',
      2,
      attachCompletionLine
    );
    const attachCompletions = provideCompletions(
      attachCompletionDoc,
      { line: 0, character: attachCompletionLine.length },
      scanner
    );
    expect(attachCompletions.some(item => item.label === 'artifacts/Evidence.PNG')).toBe(true);
  });

  it('resolves depends_on references without a Rule by canonical address or unique workspace tag', () => {
    const lines = [
      '@bug @bg-12',
      'Feature: Defect without rule',
      '',
      '  @bg-12 @depends_on(Payments/Login.case.feature.@tc-02)',
      '  Scenario: Referenced by canonical address',
      '',
      '  @bg-13 @depends_on(@tc-02)',
      '  Scenario: Referenced by workspace tag'
    ];
    const file = path.join(workspace, 'bugs', 'no-rule.bug.feature');
    const document = TextDocument.create(
      pathToFileURL(file).href,
      'gherkin',
      1,
      lines.join('\n')
    );
    scanner.scanSingleDocument(file, lines.join('\n'));

    const targetDiagnostics = validateTextDocument(document, scanner)
      .filter(diagnostic => diagnostic.message.includes('reference not found'));
    expect(targetDiagnostics).toEqual([]);

    const canonicalLine = lines.findIndex(line => line.includes('Payments/Login'));
    const canonicalDefinition = provideDefinition(
      document,
      { line: canonicalLine, character: lines[canonicalLine].indexOf('Payments') + 2 },
      scanner
    ) as any;
    expect(canonicalDefinition?.uri).toBe(pathToFileURL(caseFile).href);

    const tagLine = lines.findIndex(line => line.endsWith('@depends_on(@tc-02)'));
    const tagDefinition = provideDefinition(
      document,
      { line: tagLine, character: lines[tagLine].indexOf('@tc-02') + 2 },
      scanner
    ) as any;
    expect(tagDefinition?.uri).toBe(pathToFileURL(caseFile).href);
  });
});
