# Changelog

All notable changes to the **Testform** Visual Studio Code extension (`fromeroc9.testform-dsl`) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.9] - 2026-12-01

### Changed

- **Current Testform SDK Dependency:**
  - Updated `@fromeroc9/testform` to `1.1.3` and verified the public `@fromeroc9/testform/sdk` subpath through the extension integration tests.

## [1.0.8] - 2026-12-01

### Changed

- **Node.js 22 Runtime & Build (`package.json`, `esbuild.js`):**
  - Raised the supported runtime requirement to Node.js `>=22.23.4`.
  - Compiled extension client and language server bundles for the Node 22 target.
- **Current Testform SDK Dependency:**
  - Updated `@fromeroc9/testform` to `1.1.2` and verified the public `@fromeroc9/testform/sdk` subpath through the extension integration tests.
- **Hosted Studio Discovery (`README.md`):**
  - Added the Testform Studio deployment on Vercel to the extension README and ecosystem links.
  - Repaired corrupted README headings, ecosystem icons, separators, and bilingual text so Marketplace and GitHub render the document correctly.

---

## [1.0.7] - 2026-11-30

### Added

- **Feature-Level Identity Tag Diagnostics (`src/server/diagnostics.ts`):**
  - Added an error diagnostic when testcase or bug identity tags are placed on a `Feature:` instead of an individual `Scenario:`.
- **Official `@fromeroc9/testform/sdk` Integration & Type Bridge (`src/shared/sdk-bridge.ts`, `test/sdk-integration.test.ts`):**
  - Integrated official `@fromeroc9/testform@1.1.1` (`@fromeroc9/testform/sdk`) into `package.json` dependencies and created `src/shared/sdk-bridge.ts` providing safe re-exports for constants (`CONFIG_FILE_NAMES`, `FILE_STATE`, `FILE_BACKEND`, `FILE_CONFIG`, `FILE_DATA`, `SCOPE_CONFIG`, `SCOPE_RESOURCE_MAP`, `VERSION_STATE`), parser types (`ParserScenario`, `ParserStep`, `ParserFeature`, `ParserRule`), and core plan/sync functions (`calculatePlan`, `hashScenario`, `detectAttributeDrift`, `compareCustomFields`, `LocalBackend`).
  - Added unit test suite in `test/sdk-integration.test.ts` covering SDK re-exports, scenario hashing, attribute drift detection, and plan calculation.

### Changed

- **Unified Configuration Discovery & Scope Normalization (`src/server/workspace-scanner.ts`, `src/client/testing/test-controller.ts`, `src/client/views/state-view.ts`, `esbuild.js`):**
  - Updated `WorkspaceScanner` and `TestformTestController` to locate project boundaries and configuration files dynamically via SDK `CONFIG_FILE_NAMES` (`main.yml`, `testform.yml`, etc.) instead of hardcoded lists.
  - Aligned default scopes and scaffold paths in `WorkspaceScanner` directly with `SCOPE_CONFIG` from the Testform SDK.
  - Updated `StateView` and `TestformTestController` to use canonical `FILE_STATE` and `FILE_BACKEND` constants, and externalized optional peer dependencies in `esbuild.js` (`@aws-sdk/*`, `@azure/storage-blob`, `@google-cloud/storage`, `docx`, `exceljs`, `typescript`).

- **Licensing & Documentation:**
  - Relicensed the extension under Apache-2.0 and refreshed the README with the current ecosystem and feature overview.

### Fixed

- **Rule-Scoped Reference Resolution & File Marks (`src/server/reference-resolver.ts`):**
  - Resolve testcase, testrun, testplan, and bug references under `Rule:` consistently with the CLI, including case-insensitive identity tags.
  - Added definition, hover, and completion support for `* set run` and local `* set attach` file references.

---

## [1.0.6] - 2026-11-27

### Added

- **Unit Test Suite & CI Workflow (`vitest.config.ts`, `test/mocks/vscode.ts`, `test/extension-fixes.test.ts`, `.github/workflows/ci.yml`):**
  - Added Vitest unit tests covering extension CLI execution, QA fast-pass parsing, workspace discovery, and report slug alignment, backed by GitHub Actions CI (`typecheck`, `test`, `build`).

### Changed

- **Unified Native Explorer Instead of Duplicate Webview (`src/client/extension.ts`, `package.json`):**
  - Removed the redundant 1,481-line `SpecsHubPanel` webview (`src/client/views/specs-hub-panel.ts`); `testform.specs.openHub` now switches explorer mode if provided and focuses the native `testform.views.state` view.
  - Trimmed duplicate aliases (`file-tag`, `short`, `classic`) from `testform.testrun.targetFormat` configuration options in `package.json` while keeping LSP fallback compatibility.

### Fixed

- **Safe Subprocess CLI Execution (`src/client/terminal.ts`, `src/client/views/plan-diff-panel.ts`):**
  - Replaced interpolated shell `exec(...)` commands with `execFile`-based `execTestformCli(args, ...)` using `ELECTRON_RUN_AS_NODE=1` and proper executable quoting.
- **Accurate Test Execution Verdicts (`src/client/testing/test-controller.ts`):**
  - Scenario and suite runs now await real CLI execution exit codes and output before marking tests as passed or failed in the VS Code Testing view.
- **QA Fast-Pass, Canonical Report Slug & Workspace Discovery (`src/client/qa-fast-pass.ts`, `src/client/views/reports-view.ts`, `src/client/extension.ts`, `src/client/workspace-manager.ts`):**
  - Fixed status directive matching to `/^\s*\*?\s*(?:set|mark)\s+status\s*=/i`, aligned canonical `bidimensional` report slug, and updated state directory discovery to `root/testform.state.d`.

---

## [1.0.5] - 2026-11-26

### Added

- **Custom Status Support from `main.yml` (`set.status`) (`src/server/workspace-scanner.ts`, `src/server/completions.ts`, `src/server/diagnostics.ts`):**
  - Autocompletion for `* set status = ...` now dynamically detects user-defined statuses declared in `main.yml` under `set.status` or `status` (for both `testrun` and `bug` scopes).
  - Diagnostics engine honors custom statuses configured by the user, suppressing unknown status warnings when custom terms like `exitoso`, `aprobado`, `en_triage`, or `nuevo` are used.
- **IntelliSense Autocompletions for Logical Namespace Directive (`@ns` & `@namespace`):**
  - Registered `@ns` and `@namespace` in the general `@` tag completions menu (`src/server/completions.ts`).
  - Added smart namespace auto-detection based on parent directory structure (e.g. suggests `@ns(magento)` when editing inside `testcase/Magento/`).
  - Added contextual autocompletion inside `@ns(...)` and `@namespace(...)`: offers both inferred folder namespace and any active namespaces existing across the workspace.
  - Added `tf-ns` snippet in `snippets/gherkin.json`.
- **Hover Documentation for Logical Namespaces (`src/server/hover.ts`):**
  - Rich hover preview for `@ns(...)` and `@namespace(...)` tags showing the computed logical resource address (e.g. `magento.cart.case.feature`), full file path, and explanation.
- **Syntax Highlighting for `@namespace`:**
  - Extended directive regex pattern in `syntaxes/testform-dsl.tmLanguage.json` to highlight both `@ns` and `@namespace`.
- **Strict DSL Mark vs Field Governance Diagnostics (`src/server/diagnostics.ts`):**
  - Rejects any `* set` step in `testcase` specifications (testcases are pure BDD specifications with `Given`, `When`, `Then` steps and contract `* field` metadata).
  - Enforces `testrun` section boundaries: `Background:` allows `* set duration`, `* set attach`, `* set trace`, while prohibiting manual `status` (suite status is autocalculated). `Scenario:` strictly allows `* set status`.
  - Flags step definitions (`* field <name>`) when the field is configured with `source: "tag"` in `main.yml`, guiding users to declare it as `@tag` instead.
  - Prevents false-positive duplicate scenario ID errors in `testrun` files declared without `Rule:` by scoping direct scenario addresses by their full target path.
- **Unquoted `@depends_on` & Cross-File Testcase Resolution (`src/server/definition.ts`, `src/server/hover.ts`, `src/server/completions.ts`):**
  - Full support for unquoted `@depends_on(@tc-01)` and side-by-side tags (`@bg-01 @tc-01`) for Go-to-Definition (F12) and hover previews.
  - Automatically resolves internal tags against the enclosing `Rule:` file.
  - Direct scenario target fallback lookup for `testrun` scenarios declared without `Rule:` in both hover and definition providers.
  - Contextual autocompletions inside `@depends_on(`: suggests testcase tags of the enclosing Rule file, internal tags, and external scenario addresses.
  - General `@` completion inside `Rule:` for both `@testrun` and `@bug` suggests testcase tags.
  - Starter scaffolding snippets (`tf-testrun`, `tf-bug`) updated to the new architecture.

### Changed

- **Complete Elimination of `scaffold:` in Autocompletions & Snippets (`snippets/yaml.json`, `src/server/yaml-completions.ts`):**
  - Purged `scaffold:` property suggestions from YAML resource manifest completions and `tf-init-manifest` snippets.
  - Resource blocks in `main.yml` now directly and cleanly offer `directory:`, `filename:`, `identity:`, `match:`, `set:`, and `fields:`.
- **Defect Lifecycle Status Harmonization (`src/server/completions.ts`, `src/server/diagnostics.ts`):**
  - Aligned `@bug` scenario status autocompletion strictly to the 4 essential lifecycle statuses: `open`, `in_progress`, `resolved`, and `closed`.
  - Purged test execution verdicts (`passed`, `failed`, `pending`) from bug defect IntelliSense completions, eliminating cross-scope leakage between testruns and bugs.
  - Updated snippets and diagnostics to validate that `* set status = ...` in `@bug` files corresponds to the unified defect lifecycle (`open`, `in_progress`, `resolved`, `closed`).

### Fixed

- **GitLab Provider Manifest Schema & YAML Completions (`schemas/testform.schema.json`, `src/server/yaml-completions.ts`):**
  - Added camelCase aliases `projectId` and `tokenEnv` alongside `project_id` and `token_env` in `provider.gitlab`, allowing either format via schema `anyOf`.
  - Marked `host` explicitly as optional (`default: "https://gitlab.com"`) in schema descriptions and YAML completion snippets.
---

## [1.0.4] - 2026-11-21

### Added

- **First-Class Attachment System & Clipboard Paste Provider:**
  - Added support for `scaffold.attach` in `testform.schema.json` across global, testcase, testrun, testplan, and bug scopes.
  - Registered `DocumentPasteEditProvider` allowing developers to paste images from clipboard (`Ctrl+V`) directly into `.feature` files; automatically stores files into the configured attachment directory and inserts `* set attach = "attachments/..."`.
  - Added IntelliSense completions, hover documentation, and syntax diagnostics for `* set attach = ...` according to resource governance rules.

- **Custom Per-Scope Identity Tag Patterns (`src/shared/identity.ts`, `src/shared/identity-config.ts`, `schemas/testform.schema.json`, `snippets/yaml.json`, `src/server/yaml-completions.ts`):**
  - Added support for configurable `resource.<scope>.identity` tag patterns (e.g. `tc-*`, `tr-*`, `tp-*`, `bg-*`, or custom prefixes) in `main.yml` JSON schema validation, YAML snippets, and autocompletions.
  - Propagated workspace-configured identity pattern matching and normalization across LSP diagnostics, completions, code actions, CodeLens, hover, go-to-definition, references, workspace scanning, State Explorer, and the native Test Controller.
- **File-Scoped Visual Plan Diff (`testform.showPlanDiffCurrent`):**
  - Added the `testform.showPlanDiffCurrent` command (`package.json`, `src/client/extension.ts`) along with a `File Scope` badge, targeted loading/empty states, and a `Full Plan` toggle inside `PlanDiffPanel`.
- **First-Class `required_providers` Validation & Autocompletions (`schemas/testform.schema.json`, `src/server/yaml-completions.ts`):**
  - Added full JSON schema validation and IntelliSense autocompletions for `required_providers` in `main.yml` (both inside `testform:` block and at root level).
  - Provided ready-to-use declaration snippets for providers from Git repositories (`git::https://...`), NPM packages (`@org/provider`), and local source paths (`./custom-providers/...`).
- **Dynamic Provider Registry Autocompletions (`src/server/yaml-completions.ts`):**
  - Dynamically discovers third-party and custom providers declared under `testform.required_providers` in the active document and automatically surfaces them under `provider:` with template parameters.

### Changed

- **Linear (Scalar) vs Block (Dictionary) Completions for `provider:` and `backend:` (`schemas/testform.schema.json`, `src/server/yaml-completions.ts`):**
  - **`provider:`**:
    - Removed legacy `custom` option from `provider:` completion items and schema validation.
    - Built-in providers are strictly `local`, `github`, and `gitlab`.
    - Added linear inline completion for `local` (`provider: local`).
    - Added structured block parameter templates for `github` and `gitlab`.
  - **`backend:`**:
    - Supports linear scalar inline completion for `local` (`backend: local`).
    - Supports full parameter block snippets for all cloud backends (`s3`, `azurerm`, `gcs`, `oci`, `github`, `http`) when completing `backend:`.
    - Added contextual property autocompletions when indented inside any backend configuration block (`s3.bucket`, `azurerm.container_name`, `oci.namespace`, etc.).
- **Cucumber Gherkin Status Alignment & `* set duration` Support (`package.json`, `src/client/extension.ts`, `src/client/qa-fast-pass.ts`, `src/server/completions.ts`, `src/server/hover.ts`, `src/server/codelens.ts`):**
  - Added `testform.markUndefined` and `testform.markAmbiguous` QA Fast Pass commands and aligned status picker options, LSP status completions, hover descriptions, and `@testrun`/`@bug` snippet placeholders with Cucumber Gherkin statuses (`passed`, `failed`, `pending`, `skipped`, `undefined`, `ambiguous`) alongside legacy `blocked`.
  - Added `* set duration = ...` snippet and keyword trigger autocompletion (`src/server/completions.ts`), updated status hover/CodeLens matching to support `* set` and `* mark`, and surfaced separate `undefined`, `ambiguous`, and `blocked` summary pills in TestRun CodeLens indicators (`src/server/codelens.ts`).

### Fixed

- **Scenario Autocompletions in `@bug` files (`src/server/completions.ts`):**
  - Typing `* ` inside a `@bug` scenario now immediately offers both DSL marks (`set target = ...`, `set status = ...`, `set trace = ...`, `set attach = ...`, `set evidence = ...`) and metadata fields (`field <name> = ...`, `field severity = ...`, `field priority = ...`).
  - Added dedicated enum completions for bug defect statuses (`open`, `reopened`, `resolved`, `closed`, `failed`, `passed`).
  - Added testcase target autocompletion when typing `* set target = ` in defect specifications.
- **Direct Scenario Target Autocompletion without `Rule:` in `@testcycle` / `@testrun` (`src/server/completions.ts`):**
  - Autocompleting testcase targets on `Scenario: ` lines without an enclosing `Rule:` now sets the canonical logical address (e.g. `ParaBank/loan.case.feature.@tc-01`) instead of only the local tag (`@tc-01`), guaranteeing unambiguous testcase traceability.
- **First-Class `@testcycle` Scope Directive & Step Autocompletions (`src/shared/identity.ts`, `src/server/diagnostics.ts`, `src/server/workspace-scanner.ts`, `src/server/completions.ts`):**
  - Added `@testcycle` as an official scope directive alias for `testrun`.
  - Inside `@testcycle` and testrun scenarios, typing `* ` now correctly suggests both execution marks (`set status`, `set duration`, `set trace`, `set attach`, `set evidence`) and contract metadata fields (`field <name> = ...`).
- **Multi-Bug Target Support & Diagnostic Step Isolation (`src/server/diagnostics.ts`, `src/server/workspace-scanner.ts`):**
  - Fixed false-positive `Duplicate scenario ID in this file` error when multiple `@bug` scenarios reference the same target testcase (`* set target = <testcase>.@tc-XX`), honoring the QA architecture where one testcase can have $N$ associated defect scenarios.
  - Excluded step lines (`*`, `Given`, `When`, `Then`, `And`, `But`, tables, docstrings), `Background:`, and `Feature:` headers from duplicate scenario ID checks.
  - Enforced resource scope isolation in diagnostics so that in `@bug` files, only bug tags (`@bg-*`) are validated as declared scenario identities.
  - Prevented `workspace-scanner` from indexing step lines as scenario declarations or inflating identity ID sequences from referenced target paths.

- **Editor Title Visual Plan Diff Scope (`package.json`, `src/client/extension.ts`, `src/client/views/plan-diff-panel.ts`):**
  - Bound the `.feature` editor title bar diff button (`editor/title`) to `testform.showPlanDiffCurrent` so it computes `testform plan -target="<file>" -json` exclusively for the active feature file instead of running a full workspace plan.
  - Scoped `Apply Plan` and `Apply (-auto-approve)` actions inside `PlanDiffPanel` to `-target="<file>"` when inspecting a single file, added stale-response protection via `_requestId`, and resolved `openFile` links using `scenario.uri` for files inside scaffold directories.

---

## [1.0.3] - 2026-11-11

### Changed

- **Unquoted `@ns(...)` Parsing & Quick Fix Modernization (`src/server/workspace-scanner.ts`, `src/server/codeactions.ts`):**
  - Updated feature scanning to support unquoted (`@ns(name)`), single-quoted, and double-quoted `@ns(...)` / `@namespace(...)` / `@ns:name` directives while ignoring `#` Gherkin comments and normalizing namespaces to lowercase to match `testform` CLI semantics.
  - Updated the homonym collision Quick Fix action to exclude colliding siblings that already declare `@ns(...)` and insert standard unquoted `@ns(<folder>)` tags.

### Fixed

- **LSP Collision Diagnostics & Windows URI Resolution (`src/server/workspace-scanner.ts`, `src/server/diagnostics.ts`):**
  - Added `WorkspaceScanner.findFeatureByUri()` with `fileURLToPath` normalization so open documents reliably match scanned workspace features on Windows and prevent false `Collision Warning` diagnostics when `@ns(...)` is declared.
  - Added a `Collision Warning` check flagging duplicate `@ns(...)` values across colliding feature files that share the same basename.

---

## [1.0.2] - 2026-11-09

### Added

#### ⚡ Visual Plan Diff Webview (`testform.showPlanDiff`)
- **Interactive Visual Plan Inspector (`src/client/views/plan-diff-panel.ts`):**
  - Dedicated rich Webview panel rendering `testform plan -json` execution output.
  - Color-coded change visualization:
    - 🟢 **To Add (`+`)**: Green cards showing new resources to create.
    - 🟡 **To Change (`~`)**: Yellow cards highlighting modified attributes and hash drifts.
    - 🔴 **To Destroy (`-`)**: Red cards for resources pending deletion.
    - 🔵 **To Replace (`+/-`)**: Purple cards indicating destructive re-creations.
  - Live search bar and action filter pills (`All`, `Add`, `Change`, `Destroy`, `Replace`) for instant multi-factor inspection.
  - Expandable Gherkin step views with highlighted keywords (`Given`, `When`, `Then`, `* set`).
  - Clickable file location links opening the exact file and line in the active VS Code editor.
  - Integrated one-click actions:
    - **Apply Plan (`testform apply`)**: Directly trigger execution in the terminal.
    - **Apply (-auto-approve)**: Fast-track execution.
    - **Re-Plan**: Instant recalculation of speculative plan.

#### 🕰️ State Time Machine (`testform.views.history`)
- **Git-Powered State History Tree Provider (`src/client/views/time-machine-view.ts`):**
  - Dedicated sidebar tree view discovering all Git revisions that modified `testform.state`.
  - Serializes commit hashes, authors, relative timestamps, commit messages, and state serial badges (`[#serial]`).
  - Expandable node inspecting resource breakdowns per snapshot (Serial, Lineage, Provider, Test Cases, Runs, Plans, and Bugs count).
- **Virtual Document Diff Engine (`StateRevisionContentProvider`):**
  - Custom virtual URI scheme (`testform-state-revision://`) streaming historical states on-demand via `git show <commit>:testform.state`.
  - Seamless native VS Code Diff (`vscode.diff`) comparing any historical state revision against the current working state with zero disk clutter.
  - One-click **Restore State from Commit** action with modal confirmation dialog to safely roll back or revert `testform.state`.

#### ⚡ Real-Time LSP Incremental Indexing
- **Live Content Change Processing (`server.ts`, `workspace-scanner.ts`):**
  - Switched document change pipeline to `documents.onDidChangeContent`, enabling live AST parsing, scenario indexing, and diagnostics without requiring manual file saves.
  - Scope detection prioritized by special root tags (`@testcase`, `@testrun`, `@testplan`, `@bug`), followed by file naming conventions and `main.yml` scope mapping.

#### 💡 Enriched `Rule:` Autocompletion
- **Interactive Markdown Documentation (`completions.ts`):**
  - `Rule:` step autocompletions now display detailed scenario count, full file namespace path, and formatted markdown documentation previews in the IntelliSense widget.

#### 🛡️ Homonym Collision Diagnostics & Quick Fix
- **Duplicate Basename Warning (`diagnostics.ts`, `codeactions.ts`):**
  - Warns developers when multiple `.feature` files share the same basename without namespace segregation across folders.
  - One-click Quick Fix code action (`Add @ns("${folder}") namespace tag`) to instantly prepend the namespace tag and disambiguate references.

#### 🔍 State Explorer Resource Filtering
- **Interactive State Search (`state-view.ts`, `extension.ts`):**
  - Added `testform.filterState` command and title bar search button to instantly filter the State Explorer tree by resource ID, scenario name, or tag.
  - Added `testform.clearStateFilter` command and reset button to quickly return to the full state view.

#### ⌨️ QA Fast Pass Keybindings
- **Ergonomic Testing Shortcuts (`package.json`, `extension.ts`):**
  - Wired direct command shortcuts: `Alt+P` for `testform.plan`, `Alt+F` for `testform.formatFile`, `Alt+B` for `testform.validate`.

#### 🔄 DSL Keyword Modernization: `* set` (Replaced `* mark`)
- **IntelliSense & Language Server:**
  - Autocompletions now provide `set status = ...`, `set target = ...`, `set trace = ...`, and `set evidence = ...` snippets in `.run.feature` and `.bug.feature` documents.
  - Hover and go-to-definition providers upgraded to detect `* set target = ...` and `* set status = ...`.
- **QA Fast Pass Controller:**
  - Automated status shortcut insertions update and inject `* set status = <passed|failed|...>` lines cleanly.
- **Snippets:**
  - Updated Gherkin snippet prefix `tf-set` generating standard `* set status = ...` directives.

### Changed & Fixed

#### 🧹 Codebase Cleanup & Modernization
- Removed dead code, unused helper methods, and redundant variables across language server and extension client code.
- Clean compilation passing `tsc --noUnusedLocals --noUnusedParameters` with 0 warnings.

---

## [1.0.1] - 2026-11-06

### Added

- **Policies & Governance:**
  - Added built-in system policy `bug-target-integrity` (`warning`) ensuring bug scenarios declare either a `target =` mark, a `trace =` reference, or a traceability tag (`@tc-*` / `@tr-*`).
  - Added full support for `bug` scope in Policies & Governance tree view and diagnostic checks.
- **Language Server (LSP Diagnostics):**
  - Added real-time scenario-level validation in `diagnostics.ts` for `.bug.feature` files flagging bug scenarios lacking traceability targets.

#### Dynamic Custom Field Detection Engine
- **Workspace-wide Custom Field Scanner (`field-detector.ts`)**:
  - Automatically analyzes workspace YAML manifests (`main.yml`, `testform.yml`, `resource.yml`), the active state file (`testform.state` / `.testform/testform.state`), and all workspace `.feature` files.
  - Dynamically registers custom field names, exact occurrence counts, and provenance origins (`manifest`, `testform.state`, `*.feature`) while safely excluding native attributes (`status`, `target`, `trace`, `evidence`, etc.).
  - Serves as the central data source for field-aware reporting throughout the extension.

#### Interactive Reports Explorer (`ReportsTreeProvider`)
- **Granular Custom Field Selection**:
  - Reports in the Reports view now expand to reveal an interactive checklist of all detected project custom fields using native VS Code tree item checkboxes (`checkboxState`).
  - Users can toggle individual custom fields, select all (`testform.report.selectAllFields`), or deselect all (`testform.report.deselectAllFields`).
- **Inline Format Selector (`testform.report.selectFormat`)**:
  - Direct format picker toolbar and inline action supporting Excel (`xlsx`), Markdown (`md`), Word (`docx`), CSV (`csv`), and JSON (`json`).
- **Direct Report Execution (`testform.report.runWithSelection`)**:
  - One-click inline Play button to trigger `testform report <slug> -format=<fmt> --fields="all|none|field1,field2"` in the integrated terminal.
- **Custom Report Discovery**:
  - Dynamically scans `.testform/reports/*.ts` and `*.js` for user-defined custom reports and exposes them alongside core reports.

#### Specs Hub Export Drawer (`SpecsHubPanel`)
- **Slide-out Report Export Panel**:
  - Added an interactive collapsible Export Drawer inside the full-screen Specs Hub Webview.
  - Interactive controls including report type dropdown, format selection radio chips (Excel, Markdown, Word, CSV, JSON), and an active custom fields checklist with live count badges.
  - "Generar y Abrir Reporte" button delegates directly to `testform report` with selected filters and flags.

#### Unified Dual-Mode Explorer (`StateTreeProvider`)
- **Dual-Mode Switcher**:
  - Seamlessly toggles between **State Mode** (`testform.state`) and **Files Mode** (workspace `.feature` specification hierarchy) via top navigation bar actions (`testform.explorer.switchToFiles` and `testform.explorer.switchToState`).
- **Copy Canonical Address**:
  - Added `testform.state.copyAddress` command across tree nodes (resources, testcases, executed runs, and scenario items) to quickly copy addresses for CLI execution or suite references.

#### Language Server Protocol (LSP) Intelligence
- **Intelligent Document Scope Detection (`detectDocumentScope`)**:
  - Accurately classifies documents as `testcase`, `testrun`, `testplan`, or `bug` based on file tags, identity prefixes (`@tc-`, `@tr-`, `@tp-`, `@bg-`), path matching, and manifest `scopes:` configuration.
- **Context-Aware `Rule:` & `Scenario:` Autocompletions**:
  - `Rule:` step autocompletes `*.case.feature` within testruns, and `*.run.feature` within testplans.
  - `Scenario:` completion provides scenario target addresses within enclosing rules, respecting `testform.testrun.targetFormat` (`tag`, `tag-bare`, `canonical`, `file-tag`, `slug-tag`, `name`, `short`, `classic`).
- **Smart DSL Mark Step Snippets**:
  - Enhanced snippets and auto-replacements for `* mark status = ...`, `* mark target = ...`, `* mark trace = ...`, and `* mark evidence = ...`.

#### TestRun Architecture & Direct Canonical Addresses
- **Dual Support (Direct Addresses & Rule-based Suites)**:
  - Full support for the evolved testrun format with direct canonical targets (`Scenario: auth/login.case.feature.@tc-01`) or explicit target steps (`* mark target = ...`) without requiring an enclosing `Rule:` block.
  - Maintained 100% retrocompatibility with legacy `Rule: <path>` + `Scenario: <target>` suites.
  - Native Test Explorer and gutter play buttons automatically adapt whether scenarios are grouped under Rules or directly under the Feature.

#### Defect & Bug Tracking Resource (`.bug.feature`)
- **Native Support for Bugs & Defects**:
  - Full support for `.bug.feature` file extension, `@bug` resource tag, and `@bg-X` identity tags.
  - Automatic sequential ID suggestion (`@bg-01`, `@bg-02`) and duplicate ID detection diagnostics.
  - New `tf-bug` scaffolding snippet in empty `.feature` files.
  - Added `Bugs & Defects` category in State Explorer with `ThemeIcon('bug')`, displaying Target, Status, Custom Fields (`severity`, `priority`), Trace, and Evidence.

#### DSL Mark & Field System
- **Canonical Execution Marks**:
  - Added completions, hover documentation, and syntax highlighting for `* mark target = ...`, `* mark trace = ...`, and `* mark evidence = ...`.
  - Suggests workspace scenario addresses automatically when typing `* mark target = `.
- **Custom Fields Transparency**:
  - Clarified across hover tooltips and completions that `severity` and `priority` are user-configurable `custom_fields` stored in `custom_fields.*` in `testform.state`, declared via standard `* field <name> = <val>` steps or plain tags (`@critical`), strictly rejecting non-standard `@severity:...` syntax.

#### Configuration, Cache & Environment
- **Environment Variable Ingestion**:
  - LSP workspace scanner automatically ingests `TESTFORM_VAR_*` and `TF_VAR_*` environment variables into `scanner.config.variables`, eliminating false "Undeclared variable" diagnostics.
- **Cache Path Alignment**:
  - Backend detector in Modules view now resolves `.testform/cache/backend.json` with fallback to `.testform/backend.json`.
- **JSON Schema & Syntax Grammar**:
  - Added `bug` resource definition and allowed `additionalProperties` for custom providers and GitLab configuration in `testform.schema.json`.
  - Updated TextMate grammar for `@bug`, `@bg-`, and canonical marks.

### Changed
- **Default Report Output Format to Markdown (`md`):**
  - Updated `ReportsTreeProvider` default output format from `xlsx` to `md`, ensuring reports generated by default produce clean, lightweight Markdown documents directly viewable inside VS Code.
  - Prioritized `md` as the primary option in the `testform.report.selectFormat` QuickPick selector.

---

## [1.0.0] - 2026-10-29

### Added

#### Test Execution & State Reconciliation
- **Canonical TestRun Execution (`scenarioPlayTarget`)**:
  - Gutter play button on scenarios inside TestRun suites (`*.run.feature`) now automatically resolves and targets the parent TestRun suite identity (`testcycle\run.feature.@tr-X`) instead of the referenced testcase identity (`testcase\case.feature.@tc-Y`). This ensures Testform properly executes the run and reconciles execution status updates directly into `testform.state`.
  - Added setting `testform.testController.scenarioPlayTarget` (`testrun` | `testcase`) to configure whether playing a scenario targets the parent TestRun suite (default) or runs the individual testcase directly.
- **Execution Mutex Guard**:
  - Added concurrency lock (`isExecuting`) to prevent overlapping test executions, rapid double-clicks, and terminal command collision.
- **State Explorer Relational Inspection**:
  - Added support in State Explorer for expanding executed test cases under each TestRun (`Executed Cases (<count>)`), displaying scenario titles, identities, and live statuses.
  - Added support for inspecting TestRuns associated with TestPlans.

#### Language Server & Autocompletion
- **Rule-Scoped Scenario Targets**:
  - Scenario autocompletion inside `Rule: <path>` in a `*.run.feature` file is now strictly delimited to test cases declared within that referenced feature file.
- **Configurable Scenario Target Formats (`testform.testrun.targetFormat`)**:
  - Added support for autocompleting scenario targets using short tag identity (`@tc-1`), scenario title (`tc-1: Title`), or classic address (`path.@tc-1`), configurable via `testform.testrun.targetFormat`.
- **Field & Enum Autocompletion Enhancements**:
  - Enhanced autocompletion for `* field <name> = <value>` with automatic space formatting and enum value suggestions.
  - Tag suggestions grouped by field name with clear semantic category labels (`field`, `resource`, `identity`).
- **Orphan `@` Diagnostic Validator**:
  - Added real-time diagnostic reporting for stray or malformed `@` characters not attached to valid tag identifiers.

#### Documentation & Links
- **Official Documentation Portal**:
  - Added direct link to the official Testform documentation portal (`https://fromeroc9.github.io/testform-docs/`) in `README.md`.

---

### Fixed

#### Test Explorer & Gutter Controls
- **Duplicate Test Items in Test Controller**:
  - Resolved duplicate node keys when registering scenarios and rules in the native VS Code Test Explorer tree.
- **Gutter Play Button Range Collision**:
  - Restricted gutter run icons strictly to the `Scenario:` declaration line range, preventing execution buttons from appearing on metadata lines like `* mark status`.
- **Orphan Zombie Scenario Nodes**:
  - Fixed issue where scenario nodes from previous runs or malformed files appeared as root-level orphans in the Test Explorer tree by enforcing strict parent-child hierarchy under their declaring `Rule:`.
- **CLI Flag Redundancy**:
  - Removed redundant `-chdir="${rootPath}"` argument from `applyCurrent` and `planCurrent` terminal commands.

#### Autocompletions & Snippets
- **Snippet Pollution in Active Files**:
  - Removed static `tf-*` snippet contributions from `package.json` that cluttered scenario and rule completion lists during regular editing.
  - Template scaffolding snippets are now dynamically provided exclusively when opening or editing completely empty `.feature` files.

### Added

#### Specification Management & Specs Hub
- **Full-Screen Specs Hub (`SpecsHubPanel`)**:
  - Implemented an interactive, full-screen Editor Tab Webview for specification and execution management.
  - **KPI Metrics Dashboard**: Instant overview of total Test Cases (files and scenario counts), Test Run execution suites, and Test Plan release milestones.
  - **Live Filter & Search**: Instant client-side filtering across features, scenarios, and metadata tags (`@smoke`, `@auth`, `@tc-*`, etc.).
  - **Multi-Tab Organization**: Dedicated views for Test Cases (`*.case.feature`), Test Runs (`*.run.feature`), and Test Plans (`*.plan.feature`).
  - **Direct Jump Navigation**: One-click jump directly to the target file and exact line number in the code editor.
  - **Integrated Execution Actions**: Trigger speculative planning (`testform.plan`) and reconciliation (`testform.apply`) directly from the hub.
  - **Reactive Synchronization**: Automatically re-scans and updates when `.feature` files are created, modified, or deleted.

#### Gherkin & Testform DSL Syntax
- **Multilingual BDD Syntax Highlighting**:
  - Full native support for English and Spanish Gherkin keywords (`Feature` / `Característica`, `Scenario` / `Escenario`, `Rule` / `Regla`, `Given` / `Dado`, `When` / `Cuando`, `Then` / `Entonces`, `And` / `Y`, `But` / `Pero`, `Examples` / `Ejemplos`, `Background` / `Antecedentes`).
  - Highlighting for BDD strings, tables (`|`), comments (`#`), and triple-quote docstrings (`"""`, ` ``` `).
- **Testform DSL Engine**:
  - Template interpolations and variable resolution: `${var.*}`, `${local.*}`, `${data.*}`, `${module.*}`, `${env.*}`, and built-in functions (`lower`, `upper`, `trim`, `coalesce`, `jsonencode`, etc.).
  - Scenario and suite tags: `@testcase`, `@testrun`, `@testplan`, `@tc-*`, `@tr-*`, `@tp-*`, `@depends_on(...)`, `@module(...)`, `@target(...)`.
  - Reconciler DSL: `* mark status = [passed|failed|skipped|blocked|pending|unexecuted]`.
  - Metadata DSL: `* field <name> = <value>` with validation for declared enums and required fields.

#### Native Test Explorer (`vscode.TestController`)
- Visual Test Tree discovering all BDD test cases, run suites, and plans in the workspace.
- Gutter execution icons restricted cleanly to Feature definitions.
- Interactive status selection prompt (`passed`, `failed`, `blocked`, `skipped`, `pending`) before applying state changes.
- Automatic scenario reference resolution for Test Runs and Test Plans.

#### Language Server & Diagnostics
- Real-time diagnostics for unresolved variable paths, syntax errors, and missing required testcase fields.
- Enum value validation: Warns/errors immediately when assigning values outside declared schema enums.
- Context-aware autocompletion for variables, locals, data sources, modules, built-in functions, tags, and Outline parameter tables.
- Rich hover cards with documentation, resolved types, and default values.
- Go-to-Definition (`F12`) across features, module declarations, and variable files.

#### Sidebars & Explorers
- **State Explorer**:
  - Interactive tree view of resources recorded in `testform.state`.
  - Resource JSON inspector command (`testform.state.inspectResource`).
  - Taint (`testform state taint`) and Untaint (`testform state untaint`) actions.
  - Resource removal (`testform state rm`) and Force Unlock (`testform force-unlock`).
- **Modules & .testform Explorer**:
  - Inspection of declared modules, installed packages, environments, and governance policies.
- **Reports & Analytics**:
  - Quick generation of official reports: Test Case Summary, Test Run Detailed, Coverage Matrix, Traceability Matrix, and Quality Audit.

#### Visual Polish & Icon Integration
- **Double-Icon Folder for `.testform`**: Custom folder icon featuring the official Testform isometric logo overlaid on the folder corner, matching the design of `.vscode`.
- **Custom File Icons**: Integrated file icons for `main.yml`, `testform.yml`, `variable.yml`, `locals.yml`, `staging.yml`, `*.vars.yml`, and `testform.state`.
- **Non-Intrusive File Decorations**: Highlights Testform configuration files with the `TF` badge without altering default editor text colors.
- **Workspace Manager**: Status bar item showing the active Testform environment (`default`, `staging`, `dev`) with a quick environment switcher.

---

### Changed

#### Visual Polish & Clean Interface
- **Intuitive Status Icons in Views**:
  - Removed redundant text brackets (`[PASSED]`, `[PENDING]`, `[FAILED]`) from both State Explorer and Test Controller tree items, relying on native VS Code theme icons and status colors (green checkmark, yellow circle, red cross).
- **Cleaner Autocompletion Popups**:
  - Eliminated redundant detail header string in `Rule:` and `Scenario:` completion popups to prevent duplicate info blocks.
  - Restored rich, structured Markdown info cards for Test Case Feature Targets, Test Run Targets, and Test Case Scenarios.
- **Granular English Settings**:
  - Standardized all extension settings in `package.json` into clear, granular English descriptions and categories.
- **Command Palette Deduplication**:
  - Removed redundant `"Testform: "` prefix from command titles in `package.json`, preventing double prefix display (`Testform: Testform: ...`) in the VS Code Command Palette.
- **Authentic Branding Assets**:
  - Restored high-resolution isometric logo with full transparency, eliminating background borders and cleaning up redundant asset files.
- **Pure Standard Language Architecture**: Deprecated proprietary `testform-yaml` and `testform-gherkin` language IDs in favor of standard `yaml` and `gherkin`, eliminating conflicts with Red Hat YAML, Prettier, and third-party linters.
- **Single Dash CLI Standards**: Enforced single dash flags (`-target`, `-auto-approve`, `-format`, `-lock`) across all CLI terminal commands.
- **Clean Feature Views**: Removed redundant and noisy CodeLens buttons from scenario headers.
- **Specs View Relocation**: Migrated the test specification tree from the sidebar into the new full-width Specs Hub Editor Tab.
