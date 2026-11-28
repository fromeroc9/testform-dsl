<p align="center">
  <img src="assets/logo.png" alt="Testform Logo" width="90" height="90" />
</p>

<h1 align="center">Testform for Visual Studio Code</h1>

<p align="center">
  <strong>Declarative Test-as-Code orchestration for Git directly inside your editor.</strong><br>
  Language Server Protocol (LSP), native Test Explorer, state management, variable autoloading, Gherkin formatting, and quality governance.
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl"><img src="https://img.shields.io/visual-studio-marketplace/v/fromeroc9.testform-dsl?color=blue&label=VS%20Marketplace" alt="Visual Studio Marketplace Version" /></a>
  <a href="https://open-vsx.org/extension/fromeroc9/testform-dsl"><img src="https://img.shields.io/badge/Open%20VSX-Registry-9E00FF?style=flat-square&logo=eclipseche&logoColor=white" alt="Open VSX Registry" /></a>
  <a href="https://www.npmjs.com/package/@fromeroc9/testform"><img src="https://img.shields.io/npm/v/@fromeroc9/testform/beta?style=flat-square&color=4F46E5&label=CLI%20beta" alt="NPM Beta Version" /></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.2.0-blue.svg" alt="Extension Version v1.2.0" /></a>
  <a href="https://github.com/fromeroc9/testform-vscode/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0" /></a>
  <a href="https://fromeroc9.github.io/testform-docs/"><img src="https://img.shields.io/badge/docs-testform-blue?style=flat-square&logo=gitbook&logoColor=white" alt="Documentation Portal" /></a>
</p>

---

## ðŸŒŸ Overview

The **Testform** extension transforms Visual Studio Code into a full-featured Integrated Development Environment (IDE) for **Test-as-Code**. 

Whether you are writing declarative test cases, orchestrating test runs, managing enterprise test plans, or executing speculative plans against your test management provider (GitHub, Jira, Zephyr, Xray, or local offline storage), Testform for VS Code delivers real-time language intelligence, instant execution feedback, and deep lifecycle tooling.

---

## ðŸŒ The Testform Ecosystem

The Testform ecosystem brings declarative Test-as-Code to your entire engineering workflow through three unified solutions:

| Solution | Description | Repositories & Registries |
| :--- | :--- | :--- |
| âš¡ **Testform CLI** | Core declarative Test-as-Code state orchestration engine for Git. Planning, reconciliation, and reporting. | [![NPM](https://img.shields.io/badge/npm-package-CB3837?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/@fromeroc9/testform@beta) Â· [GitHub: fromeroc9/testform](https://github.com/fromeroc9/testform) |
| ðŸ“– **Documentation Portal** | Comprehensive bilingual documentation, guides, architecture deep-dives, CLI reference, and API specs. | ðŸŒ **[testform-docs Portal](https://fromeroc9.github.io/testform-docs/)** Â· [GitHub: fromeroc9/testform-docs](https://github.com/fromeroc9/testform-docs) |
| ðŸ§© **VS Code Extension** | Official IDE language support: Testform DSL IntelliSense, syntax highlighting, Test Explorer, and state visualizer. | [![VS Code Marketplace](https://img.shields.io/badge/VS%20Code-Marketplace-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl) [![Open VSX](https://img.shields.io/badge/Open%20VSX-Registry-9E00FF?style=flat-square&logo=eclipseche&logoColor=white)](https://open-vsx.org/extension/fromeroc9/testform-dsl) Â· [GitHub: fromeroc9/testform-vscode](https://github.com/fromeroc9/testform-vscode) |

---

## ðŸ“¦ Installation

Install the Testform extension directly from your preferred marketplace or CLI:

- **Visual Studio Marketplace:** [fromeroc9.testform-dsl](https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl)
- **Open VSX Registry:** [fromeroc9/testform-dsl](https://open-vsx.org/extension/fromeroc9/testform-dsl) (for VSCodium, Gitpod, Cursor, and Eclipse Theia)
- **Command Line:**
  ```bash
  code --install-extension fromeroc9.testform-dsl
  ```

---

## ðŸ“š Official Documentation

Comprehensive guides, API specifications, and interactive language references are available at the official documentation portal:

ðŸ‘‰ **[Official Testform Documentation Portal](https://fromeroc9.github.io/testform-docs/)**

- **Getting Started:** [Quickstart & Installation Guide](https://fromeroc9.github.io/testform-docs/es/docs/getting-started/)
- **Configuration Language:** [DSL, Blocks, Providers & State Reference](https://fromeroc9.github.io/testform-docs/es/docs/language/)
- **CLI Reference:** [Testform CLI Commands & Flags](https://fromeroc9.github.io/testform-docs/es/cli/)
- **Documentation Repository:** [fromeroc9/testform-docs](https://github.com/fromeroc9/testform-docs)

---

## ðŸš€ Key Features

### 1. âš¡ Gherkin & Testform DSL IntelliSense
- **Expression Autocompletion:** Native autocompletion for `${var.*}`, `${local.*}`, `${data.*}`, `${module.*}`, and environment variables `${env.*}` directly inside `.feature` steps and docstrings.
- **Built-in Functions:** Full IntelliSense and argument snippet insertion for core functions:
  - **Strings:** `lower()`, `upper()`, `trim()`, `trimprefix()`, `trimsuffix()`, `startswith()`, `endswith()`, `replace()`, `split()`, `join()`, `format()`, `substr()`.
  - **Collections & Maps:** `contains()`, `coalesce()`, `lookup()`, `length()`, `element()`, `slice()`, `merge()`.
  - **System & Encoding:** `env()`, `uuid()`, `timestamp()`, `jsonencode()`, `jsondecode()`, `file()`.
- **Smart Tag Suggestions:** Context-aware completion for identity tags (`@tc-X`, `@tr-X`, `@tp-X`) automatically calculating the next available sequential ID.
- **Custom Field Tags:** Auto-suggests custom fields and their permitted enum values (e.g. `@priority:Critical`, `@component:Auth`, `@severity:Blocker`).

### 2. ðŸ”„ Multi-Layer Variable & Manifest Autoload
- Testform continuously monitors your workspace, aggregating variables and local definitions across:
  1. Base manifests (`main.yml`, `testform.yml`).
  2. Domain modular manifests (`variable.yml`, `variables.yml`, `locals.yml`, `data.yml`, `resource.yml`, `output.yml`).
  3. Environment auto-load files (`*.vars.yml`, `*.vars.yaml`) loaded in strict alphabetical order.
- Immediate autocompletion with live type badges, defaults, and source file locations.

### 3. ðŸ” Go to Definition & Hover Documentation
- **F12 / Ctrl+Click:** Jump directly from any `${var.endpoint}` or `${local.auth_token}` reference in a `.feature` file to its YAML definition line.
- **Rich Hover Cards:** Hover over any variable, local, or module output to inspect its evaluated expression, default value, type, description, and source manifest path.
- **Cross-File Dependency Navigation:** Navigate `@depends_on("path/to.case.feature.@tc-1")` references with instant jump-to-target.

### 4. ðŸ›¡ï¸ Real-Time Diagnostics & Quality Gates
- **Undeclared Variables:** Highlights `${var.foo}` or `${local.bar}` references that do not exist in workspace manifests as editor warnings.
- **Dependency Directives (`@depends_on`):** Detects empty dependency targets, self-dependencies, non-existent internal tags, and missing target feature files.
- **Identity Uniqueness:** Flags duplicate identity tags (`@tc-X`, `@tr-X`, `@tp-X`) before you run `testform plan` or push to version control.
- **Schema Validation:** In-editor schema validation for `main.yml`, `variable.yml`, and `*.vars.yml`.

### 5. ðŸ§ª Native Test Explorer (VS Code Test Controller)
- Deep integration with VS Code's native **Testing** sidebar.
- Automatically discovers executable test suites (`.run.feature`) and individual test scenarios.
- Run tests directly from gutter Play icons next to scenarios or feature titles.
- **Live State Synchronization:** Watches `testform.state` and updates test statuses (`Passed`, `Failed`, `Skipped`, `Unexecuted`) dynamically as executions complete.

### 6. ðŸ“Š Testform Sidebar Views
Located in the dedicated **Testform Activity Bar** tab:

1. **Explorer (`testform.views.state`):**
   - **Unified Dual-Mode Explorer:** Seamlessly toggles between **State Mode** (`testform.state`) and **Files Mode** (`.feature` source code) via a 1-click header toolbar switch.
   - **Contextual HTML Hub:** Integrated full-screen dashboard synchronized to the active mode (State metrics vs. Files specifications).
   - Hierarchical inspection of managed resources (`testcase`, `testrun`, `testplan`, custom data sources, outputs).
   - Visual status badges (e.g., tainted resources, verification checkmarks).
   - **Inspect Resource:** Opens formatted resource state JSON in an editor tab.
   - **Taint / Untaint:** Mark resources for recreation on next apply without terminal typing.
   - **State Remove:** Remove an item from the state ledger (`testform state rm`).
   - **Force Unlock:** Release stale state locks with guided lock ID prompts.

   - **Files Mode Navigation:** Native specification tree of `.feature` source files (`*.case.feature`, `*.run.feature`, `*.plan.feature`, `*.bug.feature`) with direct jump-to-line navigation.
   - Native specification tree of `.feature` source files in the repository.
   - Categorized by scope: Test Cases (`*.case.feature`), Test Runs (`*.run.feature`), Test Plans (`*.plan.feature`), and Bugs (`*.bug.feature`).
   - One-click navigation: clicking any scenario or rule opens the `.feature` file at the exact line number.

2. **Modules (`testform.views.modules`):**
   - **Declared Modules:** Modules specified in `main.yml` with source URLs and declared outputs.
   - **Installed Modules:** Inspect frozen packages inside `.testform/modules/`.
   - **Providers:** Active provider configurations (`github`, `local`, etc.).
   - **Runtime Environment:** Quick access to `.testform/environment`, active workspace, backend config, and `.testform.lock.hcl`.
   - **Policies & Governance:** Built-in system validation policies with active/disabled statuses alongside custom policy scripts.

3. **Reports (`testform.views.reports`):**
   - One-click triggers for all core Testform reports (`testcase-summary`, `testrun-summary`, `testrun-detailed`, `testplan-summary`, `defects`, `traceability`, `coverage`, `two-dimensional`, `test-case-activity`).
   - Instant export picker for **Markdown**, **Word (.docx)**, **Excel (.xlsx)**, **JSON**, or **CSV**.

### 7. ðŸ“‘ Specs & Execution Hub (Webview Dashboard)
- Open a full-screen, interactive dashboard via `Testform: Open Test Cases, Runs & Plans Hub`.
- Search, filter by tags, and visualize all specifications across your repository.
- Jump directly to any feature file line or execute targeted speculative plans (`testform plan -target=...`) directly from the UI.

### 8. ðŸŒ Isolated Workspace Switcher
- View and switch between active workspaces (`default`, `staging`, `production`) from the status bar item `$(layers) Testform: <workspace>`.
- Automatically tracks `.testform/environment`.
- Prompt-based creation (`testform workspace new <name>`) and deletion of isolated test environments.

### 9. âœ¨ Intelligent Gherkin Formatter
- Format `.feature` files instantly via `Shift+Alt+F` / `editor.action.formatDocument`.
- Automatically aligns Feature, Rule, Background, Scenario, steps (`Given`/`When`/`Then`), DocStrings, and Data Tables.
- Full bilingual keyword support (English and Spanish: `CaracterÃ­stica`, `Regla`, `Antecedentes`, `Escenario`, `Dado`, `Cuando`, `Entonces`, `Y`, `Pero`, `Ejemplos`).

---

## âŒ¨ï¸ Command Palette Catalog

Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on macOS) and type `Testform`:

| Command | Identifier | Description |
| :--- | :--- | :--- |
| **Testform: Open Control Center Menu** | `testform.menu` | QuickPick menu displaying all available core workflows and commands. |
| **Testform: Initialize Workspace (init)** | `testform.init` | Runs `testform init` to install providers and download modules. |
| **Testform: Validate Configuration** | `testform.validate` | Verifies YAML syntax, scope definitions, and variables without executing. |
| **Testform: Speculative Plan (plan)** | `testform.plan` | Generates a speculative execution diff against the state ledger. |
| **Testform: Apply Changes (apply)** | `testform.apply` | Reconciles state and triggers test execution across configured providers. |
| **Testform: Show State Drift (diff)** | `testform.diff` | Detects drift between `.feature` files on disk and the state ledger. |
| **Testform: Inspect State or Plan (show)** | `testform.show` | Human-readable inspection of resources and attributes in state. |
| **Testform: Select Workspace** | `testform.workspace.select` | Switch or create isolated workspace environments. |
| **Testform: Force Unlock State** | `testform.state.forceUnlock` | Unlocks a stuck state file (`testform force-unlock <ID> -force`). |
| **Testform: Generate Report** | `testform.report` | Generates exportable quality reports (.md, .docx, .xlsx, .json, .csv). |
| **Testform: Open Test Cases, Runs & Plans Hub** | `testform.specs.openHub` | Focuses the unified State & Files explorer (`testform.views.state`). |
| **Testform: Show Providers Tree** | `testform.providers` | Displays configured provider plugins and version constraints. |
| **Testform: List Declared Modules** | `testform.modules.list` | Lists declared and downloaded feature modules. |
| **Testform: Update Modules** | `testform.modules.update` | Re-initializes and updates remote Git modules. |
| **Testform: Refresh State Explorer** | `testform.state.refresh` | Reloads the state tree in the sidebar. |
| **Testform: Format Document** | `testform.format` | Formats current Gherkin `.feature` file. |

---

## âš™ï¸ Configuration Settings

Customize extension behavior in your `settings.json`:

```json
{
  // Path to the testform executable binary (default: "testform" from PATH)
  "testform.executablePath": "testform",

  // Enable the Testform Gherkin formatter as the default formatter for .feature files
  "testform.format.enable": true,

  // Enable real-time syntax, variable resolution, and dependency diagnostics
  "testform.diagnostics.enable": true,

  // Automatically insert a leading space when completing field values immediately following '='
  "testform.editor.autoSpaceAfterEquals": true,

  // Enable native VS Code Test Controller integration (Test Explorer tree & gutter run icons)
  "testform.testController.enable": true,

  // Target address passed to 'testform apply' when executing a scenario play action
  // "testrun" targets the parent TestRun suite (e.g. testcycle/run.feature.@tr-1) to reconcile state
  // "testcase" targets the specific referenced TestCase address directly
  "testform.testController.scenarioPlayTarget": "testrun",

  // Target insertion format for scenario targets inside TestRun rules
  // "tag" inserts '@tc-01'
  // "canonical" inserts 'Magento/cart.case.feature.@tc-01'
  "testform.testrun.targetFormat": "tag",

  // Trace communication between VS Code and the Testform Language Server
  "testform.trace.server": "off" // "off" | "messages" | "verbose"
}
```

### Recommended `.vscode/settings.json` for Projects

```json
{
  "[gherkin]": {
    "editor.defaultFormatter": "fromeroc9.testform",
    "editor.formatOnSave": true
  },
  "[yaml]": {
    "editor.insertSpaces": true,
    "editor.tabSize": 2
  }
}
```

---

## ðŸ’¡ Code Snippets

### Gherkin Snippets (`.feature`)

| Prefix | Description | Body |
| :--- | :--- | :--- |
| `tf-testcase` | Standard TestCase Feature template | `@testcase Feature: ... Scenario: ... Given/When/Then` |
| `tf-scenario` | Single Test Scenario | `Scenario: ... Given/When/Then` |
| `tf-scenario-outline` | Scenario Outline with Examples table | `Scenario Outline: ... Examples: \| ... \|` |
| `tf-testrun` | Complete TestRun Suite manifest | `@testrun @tr-1 Feature: ... Rule: ... * mark status = ...` |
| `tf-run-rule` | TestRun Rule linking feature | `Rule: path/to.case.feature Scenario: ...` |
| `tf-testplan` | Complete TestPlan manifest | `@testplan @tp-1 Feature: ... Rule: ...` |
| `tf-depends-on` | Dependency tag directive | `@depends_on("path/to.case.feature.@tc-1")` |

### YAML Snippets (`main.yml`, `variable.yml`)

| Prefix | Description |
| :--- | :--- |
| `tf-main` | Complete starter `main.yml` with provider, backend, and scopes |
| `tf-variable` | Input variable block with type, default, and description |
| `tf-local` | Computed local value block |
| `tf-module` | External module declaration block with Git source |
| `tf-data` | Data source block |
| `tf-output` | State output block |

---

## ðŸ“¦ Installation & Setup

### Prerequisites
1. **Node.js** (v18.0.0 or higher).
2. **Testform CLI** installed globally:
   ```bash
   npm install -g @fromeroc9/testform
   ```
   Verify installation:
   ```bash
   testform --version
   ```

### Installing the Extension
- **From Visual Studio Code Marketplace:** Search for `Testform` by `fromeroc9` and click **Install**.
- **Manual VSIX Installation:**
  ```bash
  code --install-extension testform-dsl-1.0.0.vsix
  ```

---

## ðŸ› ï¸ Contributing & Development

```bash
# 1. Clone repository
git clone https://github.com/fromeroc9/testform-vscode.git
cd testform-vscode

# 2. Install dependencies
npm install

# 3. Compile client and server bundles
npm run build

# 4. Launch debugging host in VS Code
# Press F5 in Visual Studio Code

# 5. Package as VSIX
npm run package
```

---

## ðŸ“‹ Release Notes & Changelog

For a complete and detailed log of changes across versions, see [CHANGELOG.md](CHANGELOG.md):

- **[v1.0.0](CHANGELOG.md#100---2026-10-29)**: Official production release â€” Full-Screen Specs Hub, bilingual Gherkin LSP, native Test Explorer, state reconciliation, relational state explorer, and YAML manifest autoload.

---

## ðŸ“„ License

This extension is licensed under the **Apache License, Version 2.0 (Apache-2.0)**.  
See [LICENSE](LICENSE) for details.

Developed with â¤ï¸ by **Flavio Romero** (<flavio.arc9@gmail.com>).
