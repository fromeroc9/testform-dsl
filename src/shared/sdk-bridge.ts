import * as fs from 'fs';
import * as path from 'path';
import {
  CONFIG_FILE_NAMES,
  FILE_STATE,
  FILE_BACKEND,
  FILE_CONFIG,
  FILE_DATA,
  SCOPE_CONFIG,
  SCOPE_RESOURCE_MAP,
  VERSION_STATE,
  calculatePlan,
  hashScenario,
  detectAttributeDrift,
  compareCustomFields,
  arraysEqual,
  LocalBackend
} from '@fromeroc9/testform/sdk';
import type {
  ParserScenario,
  ParserStep,
  ParserFeature,
  ParserRule,
  IField,
  IScope,
  ITest,
  CalculatePlanOptions,
  DriftDetectionResult,
  PlanResult,
  PlanChange,
  IState,
  StateResource
} from '@fromeroc9/testform/sdk';

// Re-export core constants
export {
  CONFIG_FILE_NAMES,
  FILE_STATE,
  FILE_BACKEND,
  FILE_CONFIG,
  FILE_DATA,
  SCOPE_CONFIG,
  SCOPE_RESOURCE_MAP,
  VERSION_STATE
};

// Re-export core functions and classes
export {
  calculatePlan,
  hashScenario,
  detectAttributeDrift,
  compareCustomFields,
  arraysEqual,
  LocalBackend
};

// Re-export core types
export type {
  ParserScenario,
  ParserStep,
  ParserFeature,
  ParserRule,
  IField,
  IScope,
  ITest,
  CalculatePlanOptions,
  DriftDetectionResult,
  PlanResult,
  PlanChange,
  IState,
  StateResource
};

/**
 * Safely computes a deterministic scenario hash without throwing on malformed input.
 */
export function safeHashScenario(
  scenario: ParserScenario,
  scope?: IScope,
  ignoreChanges?: string[]
): string | null {
  try {
    return hashScenario(scenario, scope, ignoreChanges);
  } catch {
    return null;
  }
}

/**
 * Safely calculates a read-only speculative plan, returning null if workspace state or files cannot be parsed.
 */
export async function safeCalculatePlan(options: CalculatePlanOptions): Promise<PlanResult | null> {
  try {
    return await calculatePlan(options);
  } catch {
    return null;
  }
}

/**
 * Safely detects attribute drift against a remote issue payload.
 */
export function safeDetectAttributeDrift(
  currentAttributes: Record<string, any>,
  remoteIssue: Parameters<typeof detectAttributeDrift>[1],
  remoteCustomFields?: Record<string, string>,
  ignoreChanges?: string[]
): DriftDetectionResult {
  try {
    return detectAttributeDrift(currentAttributes, remoteIssue, remoteCustomFields, ignoreChanges);
  } catch {
    return { hasDrift: false, newAttributes: { ...currentAttributes } };
  }
}

/**
 * Safely compares local and remote custom fields.
 */
export function safeCompareCustomFields(
  localFields?: Record<string, any>,
  remoteFields?: Record<string, string>,
  ignoreFields?: string[]
): { hasDrift: boolean; reconciled: Record<string, string> } {
  try {
    return compareCustomFields(localFields, remoteFields, ignoreFields);
  } catch {
    return { hasDrift: false, reconciled: { ...(localFields || {}) } as Record<string, string> };
  }
}

/**
 * Finds the first existing Testform configuration file in `dir` according to SDK resolution order.
 */
export function findConfigFile(dir: string): string | null {
  for (const fileName of CONFIG_FILE_NAMES) {
    const fullPath = path.join(dir, fileName);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }
  return null;
}

/**
 * Creates a LocalBackend instance using the official SDK backend implementation.
 */
export function createLocalBackend(
  dir: string,
  customStatePath?: string,
  customBackupPath?: string,
  workspace?: string
): LocalBackend {
  return new LocalBackend(dir, customStatePath, customBackupPath, workspace);
}
