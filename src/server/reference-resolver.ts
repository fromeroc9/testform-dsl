import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { normalizeIdentityTagWithConfig } from '../shared/identity';
import { ScenarioIdentityInfo } from '../shared/types';
import { WorkspaceScanner } from './workspace-scanner';

export interface IndexedFeature {
  relPath: string;
  fullPath: string;
  scope: 'testcase' | 'testrun' | 'testplan' | 'bug';
  title: string;
  namespace?: string;
}

export function normalizeReferencePath(value: string): string {
  return value
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\/g, '/')
    .replace(/^\.?\//, '')
    .toLowerCase();
}

export function normalizeReferenceTag(value: string, scanner: WorkspaceScanner): string {
  return normalizeIdentityTagWithConfig(value.trim(), scanner.config.identities);
}

export function findEnclosingRule(text: string, line: number): string | null {
  const lines = text.split(/\r?\n/);
  for (let i = Math.min(line - 1, lines.length - 1); i >= 0; i--) {
    const match = lines[i].trim().match(/^(?:Rule|Regla):\s*(.+)$/i);
    if (match) return match[1].trim();
  }
  return null;
}

function logicalFeatureAddress(feature: IndexedFeature): string | null {
  return feature.namespace
    ? `${feature.namespace}.${path.basename(feature.relPath)}`
    : null;
}

export function resolveFeatureReference(
  scanner: WorkspaceScanner,
  reference: string,
  scope?: IndexedFeature['scope']
): IndexedFeature | null {
  const target = normalizeReferencePath(reference);
  if (!target) return null;

  const matches: Array<{ feature: IndexedFeature; rank: number }> = [];
  for (const feature of scanner.featureFiles.values()) {
    if (scope && feature.scope !== scope) continue;
    const relPath = normalizeReferencePath(feature.relPath);
    const baseName = normalizeReferencePath(path.basename(feature.relPath));
    const logical = logicalFeatureAddress(feature);
    const fullPath = normalizeReferencePath(feature.fullPath);
    let rank = -1;

    if (target === relPath || (logical && target === normalizeReferencePath(logical))) {
      rank = 0;
    } else if (target === baseName) {
      rank = 1;
    } else if (relPath.endsWith(`/${target}`) || fullPath.endsWith(`/${target}`)) {
      rank = 2;
    }

    if (rank >= 0) matches.push({ feature, rank });
  }

  matches.sort((a, b) => a.rank - b.rank);
  return matches[0]?.feature || null;
}

function uniqueScenarios(scanner: WorkspaceScanner): ScenarioIdentityInfo[] {
  const result: ScenarioIdentityInfo[] = [];
  const seen = new Set<string>();
  for (const info of scanner.config.scenarioAddresses.values()) {
    const key = `${path.resolve(info.sourceFile).toLowerCase()}::${info.line}::${normalizeReferenceTag(info.tag, scanner)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(info);
  }
  return result;
}

export function scenariosForRule(
  scanner: WorkspaceScanner,
  rule: string,
  scope?: IndexedFeature['scope']
): ScenarioIdentityInfo[] {
  const feature = resolveFeatureReference(scanner, rule, scope);
  if (!feature) return [];
  const sourcePath = path.resolve(feature.fullPath).toLowerCase();
  return uniqueScenarios(scanner).filter(
    info => path.resolve(info.sourceFile).toLowerCase() === sourcePath
  );
}

export function resolveScenarioReference(
  scanner: WorkspaceScanner,
  reference: string,
  rule?: string | null
): ScenarioIdentityInfo | null {
  const cleanReference = reference.trim().replace(/^["']|["']$/g, '');
  if (!cleanReference || cleanReference === '*') return null;

  const candidates = rule
    ? scenariosForRule(scanner, rule)
    : uniqueScenarios(scanner);
  const normalizedTag = normalizeReferenceTag(cleanReference, scanner);
  const normalizedAddress = normalizeReferencePath(cleanReference);
  const bareTarget = normalizedAddress.replace(/^@/, '');

  for (const info of candidates) {
    const infoTag = normalizeReferenceTag(info.tag, scanner);
    if (infoTag === normalizedTag) return info;

    const addresses = [
      info.address,
      info.delimitedAddress,
      info.namespaceAddress,
      `${path.basename(info.sourceFile)}.${info.tag}`
    ].filter((value): value is string => Boolean(value));
    if (addresses.some(address => normalizeReferencePath(address) === normalizedAddress)) {
      return info;
    }

    if (
      info.title.trim().toLowerCase() === cleanReference.toLowerCase() ||
      normalizedTag.replace(/^@/, '') === bareTarget && infoTag === normalizedTag
    ) {
      return info;
    }
  }

  if (rule) return null;

  for (const [address, info] of scanner.config.scenarioAddresses) {
    const normalizedStored = normalizeReferencePath(address);
    if (normalizedStored === normalizedAddress || normalizedStored.endsWith(`/${normalizedAddress}`)) {
      return info;
    }
  }
  return null;
}

export function resolveDocumentTag(
  document: TextDocument,
  positionLine: number,
  tag: string,
  scanner: WorkspaceScanner
): { line: number; title: string } | null {
  const normalizedTarget = normalizeReferenceTag(tag, scanner);
  const lines = document.getText().split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (i === positionLine) continue;
    const line = lines[i].replace(/@depends_on\s*\([^)]*\)/gi, '');
    const tags = line.match(/@[a-zA-Z0-9_-]+/g) || [];
    if (!tags.some(value => normalizeReferenceTag(value, scanner) === normalizedTarget)) continue;

    let title = tag;
    for (let j = i; j < Math.min(lines.length, i + 5); j++) {
      const titleMatch = lines[j].match(/^(?:Scenario|Scenario Outline|Escenario|Esquema del escenario)\s*:\s*(.*)$/i);
      if (titleMatch) {
        title = titleMatch[1].trim();
        break;
      }
    }
    return { line: i, title };
  }
  return null;
}

function resolvePathCaseInsensitive(candidate: string): string | null {
  const absolute = path.resolve(candidate);
  const parsed = path.parse(absolute);
  const segments = absolute.slice(parsed.root.length).split(path.sep).filter(Boolean);
  let current = parsed.root;
  for (const segment of segments) {
    if (!fs.existsSync(current)) return null;
    const match = fs.readdirSync(current, { withFileTypes: true })
      .find(entry => entry.name.toLowerCase() === segment.toLowerCase());
    if (!match) return null;
    current = path.join(current, match.name);
  }
  return fs.existsSync(current) ? current : null;
}

export function resolveLocalFileReference(
  scanner: WorkspaceScanner,
  document: TextDocument,
  reference: string,
  kind: 'run' | 'attach'
): string | null {
  const clean = reference.trim().replace(/^["']|["']$/g, '');
  if (!clean) return null;

  let target = clean;
  if (kind === 'run' && !/\.run\.feature$/i.test(target)) {
    target = target.replace(/\.feature$/i, '') + '.run.feature';
  }

  if (kind === 'run') {
    const feature = resolveFeatureReference(scanner, target, 'testrun');
    if (feature) return feature.fullPath;
  }

  let documentPath: string | null = null;
  if (document.uri.startsWith('file://')) {
    try {
      documentPath = fileURLToPath(document.uri);
    } catch {}
  }
  const documentDirectory = documentPath
    ? path.dirname(documentPath)
    : path.dirname(document.uri);
  const scaffold = scanner.config.scaffoldDirectories?.testrun || 'testruns';
  const candidates = [
    path.join(scanner.getWorkspaceRoot(), target),
    path.join(documentDirectory, target)
  ];
  if (kind === 'run' && !normalizeReferencePath(target).startsWith(normalizeReferencePath(scaffold) + '/')) {
    candidates.push(path.join(scanner.getWorkspaceRoot(), scaffold, target));
  }

  for (const candidate of candidates) {
    const resolved = resolvePathCaseInsensitive(candidate);
    if (resolved && fs.statSync(resolved).isFile()) return resolved;
  }
  return null;
}

export function listWorkspaceFiles(
  scanner: WorkspaceScanner,
  kind: 'run' | 'attach'
): Array<{ relPath: string; fullPath: string }> {
  if (kind === 'run') {
    return [...scanner.featureFiles.values()]
      .filter(feature => feature.scope === 'testrun')
      .map(feature => ({ relPath: feature.relPath, fullPath: feature.fullPath }));
  }

  const ignored = new Set(['node_modules', '.git', '.testform', 'dist', 'coverage', '.system_generated']);
  const files: Array<{ relPath: string; fullPath: string }> = [];
  const walk = (directory: string): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(directory, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name) && !entry.name.startsWith('.')) {
          walk(path.join(directory, entry.name));
        }
      } else if (entry.isFile()) {
        const fullPath = path.join(directory, entry.name);
        files.push({
          relPath: path.relative(scanner.getWorkspaceRoot(), fullPath).replace(/\\/g, '/'),
          fullPath
        });
      }
    }
  };
  walk(scanner.getWorkspaceRoot());
  return files;
}
