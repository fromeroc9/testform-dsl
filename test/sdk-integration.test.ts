import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  arraysEqual,
  calculatePlan,
  compareCustomFields,
  CONFIG_FILE_NAMES,
  createLocalBackend,
  detectAttributeDrift,
  FILE_BACKEND,
  FILE_CONFIG,
  FILE_DATA,
  FILE_STATE,
  findConfigFile,
  hashScenario,
  LocalBackend,
  ParserScenario,
  safeCalculatePlan,
  safeCompareCustomFields,
  safeDetectAttributeDrift,
  safeHashScenario,
  SCOPE_CONFIG,
  SCOPE_RESOURCE_MAP,
  VERSION_STATE,
} from "../src/shared/sdk-bridge";
import { WorkspaceScanner } from "../src/server/workspace-scanner";

describe("@fromeroc9/testform SDK integration", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "testform-sdk-integration-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("re-exports core SDK constants and functions from sdk-bridge", () => {
    expect(Array.isArray(CONFIG_FILE_NAMES)).toBe(true);
    expect(CONFIG_FILE_NAMES).toContain("main.yml");
    expect(CONFIG_FILE_NAMES).toContain("testform.yml");
    expect(CONFIG_FILE_NAMES).toContain("testform.config.yml");

    expect(FILE_STATE).toBe("testform.state");
    expect(FILE_BACKEND).toBe(".testform/cache/backend.json");
    expect(FILE_CONFIG).toBe("main.yml");
    expect(FILE_DATA).toBe(".testform/data.json");
    expect(VERSION_STATE).toBe("1.0");

    expect(SCOPE_CONFIG.testcase).toMatchObject({
      tag: "@testcase",
      ext: ".case.feature",
      resource: "testcase",
    });
    expect(SCOPE_CONFIG.testrun).toMatchObject({
      tag: "@testrun",
      ext: ".run.feature",
      resource: "testrun",
    });
    expect(SCOPE_CONFIG.testplan).toMatchObject({
      tag: "@testplan",
      ext: ".plan.feature",
      resource: "testplan",
    });
    expect(SCOPE_CONFIG.bug).toMatchObject({
      tag: "@bug",
      ext: ".bug.feature",
      resource: "bug",
    });
    expect(SCOPE_RESOURCE_MAP.testcase).toBe("testcase");

    expect(typeof calculatePlan).toBe("function");
    expect(typeof hashScenario).toBe("function");
    expect(typeof detectAttributeDrift).toBe("function");
    expect(typeof compareCustomFields).toBe("function");
    expect(typeof arraysEqual).toBe("function");
    expect(typeof LocalBackend).toBe("function");
  });

  it("computes deterministic hashes with hashScenario and safeHashScenario", () => {
    const scenarioA: ParserScenario = {
      uri: "testcase\\auth\\login.case.feature",
      feature: {
        tags: ["@testcase"],
        keyword: "Feature",
        name: "Authentication",
        description: "",
        location: 1,
      },
      location: 5,
      keyword: "Scenario",
      name: "Valid user login",
      description: "",
      steps: [
        { keyword: "Given ", text: "the user is on the login page" },
        { keyword: "Then ", text: "they are redirected to dashboard" },
      ],
      tags: ["@tc-1", "@smoke"],
    };

    const scenarioB: ParserScenario = {
      ...scenarioA,
      uri: "testcase/auth/login.case.feature",
    };

    const hashA = hashScenario(scenarioA, "testcase");
    const hashB = safeHashScenario(scenarioB, "testcase");

    expect(hashA).toBeTypeOf("string");
    expect(hashA.length).toBeGreaterThan(0);
    expect(hashB).toBe(hashA);
  });

  it("detects attribute drift and compares custom fields & arrays via SDK helpers", () => {
    expect(arraysEqual(["smoke", "auth"], "AUTH, smoke")).toBe(true);
    expect(arraysEqual(["smoke"], ["regression"])).toBe(false);

    const fieldComp = safeCompareCustomFields(
      { priority: "high", env: "staging" },
      { PRIORITY: "@high", ENV: "prod" }
    );
    expect(fieldComp.hasDrift).toBe(true);
    expect(fieldComp.reconciled.env).toBe("prod");

    const drift = safeDetectAttributeDrift(
      {
        title: "Old Title",
        labels: ["smoke"],
        assignees: ["alice"],
        milestone: "v1",
        custom_fields: { priority: "high" },
      },
      {
        id: 42,
        number: 42,
        title: "Updated Title",
        state: "open",
        labels: ["smoke", "regression"],
        assignees: ["alice"],
        milestone: "v2",
      },
      { priority: "critical" }
    );

    expect(drift.hasDrift).toBe(true);
    expect(drift.newAttributes.title).toBe("Updated Title");
    expect(drift.newAttributes.labels).toEqual(["smoke", "regression"]);
    expect(drift.newAttributes.milestone).toBe("v2");
    expect(drift.newAttributes.custom_fields).toEqual({ priority: "critical" });
  });

  it("calculates speculative plan via calculatePlan and LocalBackend", async () => {
    fs.writeFileSync(
      path.join(tmpDir, FILE_CONFIG),
      [
        "provider: local",
        "resource:",
        "  testcase:",
        "    match: '*.case.feature'",
        "    identity: 'tc-*'",
      ].join("\n"),
      "utf8"
    );

    const tcDir = path.join(tmpDir, "testcase");
    fs.mkdirSync(tcDir, { recursive: true });
    fs.writeFileSync(
      path.join(tcDir, "checkout.case.feature"),
      [
        "@testcase",
        "Feature: Checkout",
        "",
        "  @tc-1",
        "  Scenario: Complete checkout",
        "    Given user has items in cart",
        "    When user completes checkout",
        "    Then order is confirmed",
      ].join("\n"),
      "utf8"
    );

    expect(findConfigFile(tmpDir)).toBe(path.join(tmpDir, FILE_CONFIG));

    const backend = createLocalBackend(tmpDir);
    expect(await backend.exists()).toBe(false);

    const plan = await safeCalculatePlan({
      dir: tmpDir,
      scope: "testcase",
    });

    expect(plan).not.toBeNull();
    expect(plan!.hasChanges).toBe(true);
    expect(plan!.changes.length).toBe(1);
    expect(plan!.changes[0].action).toBe("add");
    expect(plan!.changes[0].resourceType).toBe("testcase");
  });

  it("workspace scanner uses CONFIG_FILE_NAMES and SCOPE_CONFIG", () => {
    // Use the last config filename in CONFIG_FILE_NAMES to ensure all SDK config names are recognized
    const configName = CONFIG_FILE_NAMES[CONFIG_FILE_NAMES.length - 1];
    fs.writeFileSync(
      path.join(tmpDir, configName),
      [
        "variable:",
        "  base_url:",
        "    type: string",
        "    default: https://example.test",
        "resource:",
        "  testcase:",
        "    identity: 'custom-*'",
      ].join("\n"),
      "utf8"
    );

    // Create a nested project boundary using another CONFIG_FILE_NAMES entry
    const nestedDir = path.join(tmpDir, "subproject");
    fs.mkdirSync(nestedDir, { recursive: true });
    fs.writeFileSync(
      path.join(nestedDir, "testform.yml"),
      [
        "variable:",
        "  nested_only_var:",
        "    default: ignored",
      ].join("\n"),
      "utf8"
    );

    const scanner = new WorkspaceScanner(tmpDir);
    scanner.scanAll();

    expect(scanner.config.variables.has("base_url")).toBe(true);
    expect(scanner.config.variables.has("nested_only_var")).toBe(false);
    expect(scanner.config.identities.testcase).toBe("custom-*");
    expect(scanner.config.scopes.testrun).toBe(`*${SCOPE_CONFIG.testrun.ext}`);
    expect(scanner.config.scopes.testplan).toBe(`*${SCOPE_CONFIG.testplan.ext}`);
    expect(scanner.config.scopes.bug).toBe(`*${SCOPE_CONFIG.bug.ext}`);
  });
});
