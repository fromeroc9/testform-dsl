import { Definition, Location, Position, Range } from 'vscode-languageserver';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { pathToFileURL } from 'url';
import { WorkspaceScanner } from './workspace-scanner';
import {
  extractFeatureAddressAtLine,
  findAllIdentityMatchesInLine,
} from '../shared/identity';
import {
  findEnclosingRule,
  resolveDocumentTag,
  resolveFeatureReference,
  resolveLocalFileReference,
  resolveScenarioReference
} from './reference-resolver';

export function provideDefinition(
  document: TextDocument,
  position: Position,
  scanner: WorkspaceScanner
): Definition | null {
  const text = document.getText();
  const offset = document.offsetAt(position);

  const exprRegex = /\$\{([^}]+)\}/g;
  let match: RegExpExecArray | null;

  while ((match = exprRegex.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    if (offset >= start && offset <= end) {
      const exprContent = match[1].trim();

      // Check var.<name>
      const varMatch = exprContent.match(/\bvar\.([a-zA-Z0-9_]+)\b/);
      if (varMatch) {
        const varName = varMatch[1];
        const info = scanner.config.variables.get(varName);
        if (info && info.sourceFile) {
          const uri = pathToFileURL(info.sourceFile).href;
          const range: Range = {
            start: { line: info.line, character: 0 },
            end: { line: info.line, character: 100 }
          };
          return Location.create(uri, range);
        }
      }

      // Check local.<name>
      const localMatch = exprContent.match(/\blocal\.([a-zA-Z0-9_]+)\b/);
      if (localMatch) {
        const localName = localMatch[1];
        const info = scanner.config.locals.get(localName);
        if (info && info.sourceFile) {
          const uri = pathToFileURL(info.sourceFile).href;
          const range: Range = {
            start: { line: info.line, character: 0 },
            end: { line: info.line, character: 100 }
          };
          return Location.create(uri, range);
        }
      }

      // Check data.<name> or data.<type>.<name>
      const dataMatch = exprContent.match(/\bdata\.([a-zA-Z0-9_.]+)\b/);
      if (dataMatch) {
        const dataKey = dataMatch[1];
        const info = scanner.config.dataSources.get(dataKey);
        if (info && info.sourceFile) {
          const uri = pathToFileURL(info.sourceFile).href;
          const range: Range = {
            start: { line: info.line, character: 0 },
            end: { line: info.line, character: 100 }
          };
          return Location.create(uri, range);
        }
      }

      // Check module.<name>
      const modMatch = exprContent.match(/\bmodule\.([a-zA-Z0-9_]+)\b/);
      if (modMatch) {
        const modName = modMatch[1];
        const modInfo = scanner.declaredModules.get(modName);
        if (modInfo && modInfo.source) {
          const modUri = pathToFileURL(modInfo.source).href;
          return Location.create(modUri, { start: { line: 0, character: 0 }, end: { line: 0, character: 100 } });
        }
      }
    }
  }

  // 2. Line context: Go to definition on @depends_on("...")
  const lineText = document.getText({
    start: { line: position.line, character: 0 },
    end: { line: position.line + 1, character: 0 }
  });

  const setReferenceMatch = lineText.match(/^\s*\*\s*set\s+(run|attach)\s*=\s*(.+?)\s*$/i);
  if (setReferenceMatch) {
    const kind = setReferenceMatch[1].toLowerCase() as 'run' | 'attach';
    const targetFile = resolveLocalFileReference(scanner, document, setReferenceMatch[2], kind);
    if (targetFile) {
      return Location.create(pathToFileURL(targetFile).href, {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 100 }
      });
    }
  }

  const dependsOnMatch = lineText.match(/@depends_on\s*\(\s*([^)]+)\s*\)/);
  if (dependsOnMatch) {
    const targetMatches = [...dependsOnMatch[1].matchAll(/(?:["']([^"']*)["']|([^\s,()[\]"']+))/g)];
    for (const tm of targetMatches) {
      const address = (tm[1] ?? tm[2] ?? '').trim();
      if (!address) continue;
      const enclosingRule = findEnclosingRule(document.getText(), position.line);

      if (address.startsWith('@')) {
        const internal = enclosingRule
          ? null
          : resolveDocumentTag(document, position.line, address, scanner);
        if (internal) {
          return Location.create(document.uri, {
            start: { line: internal.line, character: 0 },
            end: { line: internal.line, character: 100 }
          });
        }
        const target = resolveScenarioReference(scanner, address, enclosingRule)
          || resolveScenarioReference(scanner, address);
        if (target) {
          return Location.create(pathToFileURL(target.sourceFile).href, {
            start: { line: target.line, character: 0 },
            end: { line: target.line, character: 100 }
          });
        }
      } else {
        // External reference by address
        const targetScenario = resolveScenarioReference(scanner, address, enclosingRule)
          || resolveScenarioReference(scanner, address);
        if (targetScenario) {
          const uri = pathToFileURL(targetScenario.sourceFile).href;
          return Location.create(uri, {
            start: { line: targetScenario.line, character: 0 },
            end: { line: targetScenario.line, character: 100 }
          });
        }
      }
    }
  }

  // 2.1 Direct tag association: @bg-01 @tc-01 (jump to testcase if clicking on @tc-XX)
  const tcTagMatch = lineText.match(/(@(?:tc|TC)(?:-\d+)?)\b/);
  if (tcTagMatch) {
    const tcTag = tcTagMatch[1];
    const enclosingRule = findEnclosingRule(document.getText(), position.line);
    const info = resolveScenarioReference(scanner, tcTag, enclosingRule)
      || resolveScenarioReference(scanner, tcTag);
    if (info) {
      return Location.create(pathToFileURL(info.sourceFile).href, {
        start: { line: info.line, character: 0 },
        end: { line: info.line, character: 100 }
      });
    }
  }

  // 3. Line context: Rule file reference (e.g. Rule: auth/login.case.feature or Rule: suites/smoke.run.feature)
  const ruleMatch = lineText.match(/^(?:\s*Rule|\s*Regla):\s*([a-zA-Z0-9_./-]+\.(?:case|run|plan|bug)\.feature)/i);
  if (ruleMatch) {
    const rawPath = ruleMatch[1].trim();
    const feat = resolveFeatureReference(scanner, rawPath);
    if (feat) {
      return Location.create(pathToFileURL(feat.fullPath).href, {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 100 }
      });
    }
  }

  // 3.1 Line context: Scenario address or target in Testrun / Bug (e.g. Scenario: login.case.feature.@tc-1 or * set target = login.case.feature.@flaviotag-1)
  const markTargetMatch = lineText.match(/^\s*\*\s*mark\s+target\s*=\s*(.+)$/i);
  const targetExpr = markTargetMatch ? markTargetMatch[1].trim().replace(/^["']|["']$/g, '') : null;

  const rawAddr = targetExpr || extractFeatureAddressAtLine(lineText);
  if (rawAddr) {
    const targetScenario = resolveScenarioReference(
      scanner,
      rawAddr,
      findEnclosingRule(document.getText(), position.line)
    ) || resolveScenarioReference(scanner, rawAddr);
    if (targetScenario) {
      const uri = pathToFileURL(targetScenario.sourceFile).href;
      return Location.create(uri, {
        start: { line: targetScenario.line, character: 0 },
        end: { line: targetScenario.line, character: 100 }
      });
    }
    // If it's a file without scenario, jump to start of file
    const feat = resolveFeatureReference(scanner, rawAddr);
    if (feat) {
      return Location.create(pathToFileURL(feat.fullPath).href, {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 100 }
      });
    }
  }

  // 4. Line context: Scenario target under Rule in testrun
  const scenarioHeaderMatch = lineText.match(/^(?:\s*Scenario|\s*Escenario|\s*Scenario Outline|\s*Esquema del escenario):\s*(.*)$/i);
  if (scenarioHeaderMatch) {
    const rawTarget = scenarioHeaderMatch[1].trim();
    const enclosingRule = findEnclosingRule(document.getText(), position.line);

    if (enclosingRule) {
      const info = resolveScenarioReference(scanner, rawTarget, enclosingRule);
      if (info) {
        return Location.create(pathToFileURL(info.sourceFile).href, {
          start: { line: info.line, character: 0 },
          end: { line: info.line, character: 100 }
        });
      }
    } else {
      // Direct scenario target lookup without enclosing Rule
      const targetScenario = resolveScenarioReference(scanner, rawTarget);
      if (targetScenario) {
        return Location.create(pathToFileURL(targetScenario.sourceFile).href, {
          start: { line: targetScenario.line, character: 0 },
          end: { line: targetScenario.line, character: 100 }
        });
      }
    }
  }

  // 5. Line context: Identity tag reference in step or tag (configured resource.<scope>.identity or @tc-X)
  const idMatches = findAllIdentityMatchesInLine(lineText, scanner.config.identities);
  const idMatch =
    idMatches.find(m => position.character >= m.index && position.character <= m.index + m.length) ||
    idMatches[0];
  if (idMatch) {
    const enclosingRule = findEnclosingRule(document.getText(), position.line);
    const scenario = resolveScenarioReference(scanner, idMatch.rawTag, enclosingRule)
      || resolveScenarioReference(scanner, idMatch.rawTag);
    if (scenario) {
      const uri = pathToFileURL(scenario.sourceFile).href;
      return Location.create(uri, {
        start: { line: scenario.line, character: 0 },
        end: { line: scenario.line, character: 100 }
      });
    }
  }

  return null;
}
