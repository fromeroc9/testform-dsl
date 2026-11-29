<p align="center">
  <img src="assets/logo.png" alt="Testform Logo" width="90" height="90" />
</p>

<h1 align="center">Testform for Visual Studio Code</h1>

<p align="center">
  <strong>Declarative Test-as-Code (TaC) orchestration for Git directly inside your editor.</strong><br>
  Language Server Protocol (LSP), native Test Explorer, state management, variable autoloading, Gherkin formatting, and quality governance.
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl"><img src="https://img.shields.io/visual-studio-marketplace/v/fromeroc9.testform-dsl?color=blue&label=VS%20Marketplace" alt="Visual Studio Marketplace Version" /></a>
  <a href="https://open-vsx.org/extension/fromeroc9/testform-dsl"><img src="https://img.shields.io/badge/Open%20VSX-Registry-9E00FF?style=flat-square&logo=eclipseche&logoColor=white" alt="Open VSX Registry" /></a>
  <a href="https://www.npmjs.com/package/@fromeroc9/testform"><img src="https://img.shields.io/npm/v/@fromeroc9/testform/beta?style=flat-square&color=4F46E5&label=CLI%20beta" alt="NPM Beta Version" /></a>
  <a href="https://github.com/fromeroc9/testform-studio"><img src="https://img.shields.io/badge/Testform%20Studio-Web%20%26%20Desktop-7950F2?style=flat-square&logo=react&logoColor=white" alt="Testform Studio" /></a>
  <a href="https://fromeroc9.github.io/testform-docs/"><img src="https://img.shields.io/badge/docs-testform-blue?style=flat-square&logo=gitbook&logoColor=white" alt="Documentation Portal" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="License: Apache-2.0" /></a>
</p>

---

## 🌟 Overview

The **Testform** extension transforms Visual Studio Code into a full-featured Integrated Development Environment (IDE) for **Test-as-Code (TaC)**. 

Whether you are writing declarative test cases, orchestrating test runs, managing enterprise test plans, or executing speculative plans against your test management provider (GitHub, Jira, Zephyr, Xray, or local offline storage), Testform for VS Code delivers real-time language intelligence, instant execution feedback, and deep lifecycle tooling.

---

## 🌐 The Testform Ecosystem

The Testform ecosystem brings declarative Test-as-Code to your entire engineering workflow through complementary, specialized solutions:

| Solution | Description | Repositories & Registries |
| :--- | :--- | :--- |
| ⚡ **Testform CLI & SDK** | Core declarative Test-as-Code state orchestration engine for Git. Planning, reconciliation, and reporting. | [![NPM](https://img.shields.io/badge/npm-package-CB3837?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/@fromeroc9/testform) · [GitHub: fromeroc9/testform](https://github.com/fromeroc9/testform) |
| 🖥️ **Testform Studio** | Modern visual desktop & web IDE for Test-as-Code. Visual canvases for Test Cases, Runs, Plans, Defects, and Drift Inspection. | [![GitHub Studio](https://img.shields.io/badge/GitHub-testform--studio-7950F2?style=flat-square&logo=github&logoColor=white)](https://github.com/fromeroc9/testform-studio) · [GitHub: fromeroc9/testform-studio](https://github.com/fromeroc9/testform-studio) |
| 🧩 **VS Code Extension** | Official IDE language support: Testform DSL IntelliSense, syntax highlighting, Test Explorer, and state visualizer. | [![VS Code](https://img.shields.io/badge/VS%20Code-Marketplace-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl) [![Open VSX](https://img.shields.io/badge/Open%20VSX-Registry-9E00FF?style=flat-square&logo=eclipseche&logoColor=white)](https://open-vsx.org/extension/fromeroc9/testform-dsl) · [GitHub: fromeroc9/testform-vscode](https://github.com/fromeroc9/testform-vscode) |
| 📖 **Documentation Portal** | Comprehensive bilingual documentation, guides, architecture deep-dives, CLI reference, and API specs. | 🌐 **[testform-docs Portal](https://fromeroc9.github.io/testform-docs/)** · [GitHub: fromeroc9/testform-docs](https://github.com/fromeroc9/testform-docs) |
| 🤖 **Testform MCP Server** | Model Context Protocol server exposing Testform to AI assistants (Antigravity, Cursor, Claude Code, Windsurf). | [![NPM](https://img.shields.io/badge/npm-MCP%20Server-22C55E?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/@fromeroc9/testform-mcp) · [GitHub: fromeroc9/testform-mcp](https://github.com/fromeroc9/testform-mcp) |

---

## 📦 Installation

Install the Testform extension directly from your preferred marketplace or CLI:

* **Visual Studio Marketplace:** [fromeroc9.testform-dsl](https://marketplace.visualstudio.com/items?itemName=fromeroc9.testform-dsl)
* **Open VSX Registry:** [fromeroc9/testform-dsl](https://open-vsx.org/extension/fromeroc9/testform-dsl) (for VSCodium, Gitpod, Cursor, and Eclipse Theia)
* **Command Line:**
  ```bash
  code --install-extension fromeroc9.testform-dsl
  ```

---

## 🚀 Key Features

### 1. ⚡ Gherkin & Testform DSL IntelliSense
* **Expression Autocompletion:** Native autocompletion for `${var.*}`, `${local.*}`, `${data.*}`, `${module.*}`, and environment variables `${env.*}` directly inside `.feature` steps and docstrings.
* **Built-in Functions:** Full IntelliSense and argument snippet insertion for core functions:
  * **Strings:** `lower()`, `upper()`, `trim()`, `trimprefix()`, `trimsuffix()`, `startswith()`, `endswith()`, `replace()`, `split()`, `join()`, `format()`, `substr()`.
  * **Collections & Maps:** `contains()`, `coalesce()`, `lookup()`, `length()`, `element()`, `slice()`, `merge()`.
  * **System & Encoding:** `env()`, `uuid()`, `timestamp()`, `jsonencode()`, `jsondecode()`, `file()`.
* **Smart Tag Suggestions:** Context-aware completion for identity tags (`@tc-X`, `@tr-X`, `@tp-X`, `@bg-X`) automatically calculating the next available sequential ID.
* **Custom Field Tags:** Auto-suggests custom fields and their permitted enum values (e.g. `@priority:Critical`, `@component:Auth`, `@severity:Blocker`).

### 2. 🔄 Multi-Layer Variable & Manifest Autoload
* Testform continuously monitors your workspace, aggregating variables and local definitions across:
  1. Base manifests (`main.yml`, `testform.yml`).
  2. Domain modular manifests (`variable.yml`, `variables.yml`, `locals.yml`, `data.yml`, `resource.yml`, `output.yml`).
  3. Environment auto-load files (`*.vars.yml`, `*.vars.yaml`) loaded in strict alphabetical order.
* Immediate autocompletion with live type badges, defaults, and source file locations.

### 3. 🔍 Go to Definition & Hover Documentation
* **F12 / Ctrl+Click:** Jump directly from any `${var.endpoint}` or `${local.auth_token}` reference in a `.feature` file to its YAML definition line.
* **Rich Hover Cards:** Hover over any variable, local, or module output to inspect its evaluated expression, default value, type, description, and source manifest path.
* **Cross-File Dependency Navigation:** Navigate `@depends_on("path/to.case.feature.@tc-1")` references with instant jump-to-target.

### 4. 🛡️ Real-Time Diagnostics & Quality Gates
* **Undeclared Variables:** Highlights `${var.foo}` or `${local.bar}` references that do not exist in workspace manifests as editor warnings.
* **Feature-Level Tag Governance (`no-feature-tags`):** Strictly enforces that scenario identity tags (`@tc-X`, `@bg-X`) belong on individual scenarios and never on the `Feature:` line.
* **Dependency Directives (`@depends_on`):** Detects empty dependency targets, self-dependencies, non-existent internal tags, and missing target feature files.
* **Identity Uniqueness:** Flags duplicate identity tags (`@tc-X`, `@tr-X`, `@tp-X`, `@bg-X`) before you run `testform plan` or push to version control.
* **Schema Validation:** In-editor schema validation for `main.yml`, `variable.yml`, and `*.vars.yml`.

### 5. 🧪 Native Test Explorer (VS Code Test Controller)
* Deep integration with VS Code's native **Testing** sidebar.
* Automatically discovers executable test suites (`.run.feature`) and individual test scenarios.
* Run tests directly from gutter Play icons next to scenarios or feature titles.
* **Live State Synchronization:** Watches `testform.state` and updates test statuses (`Passed`, `Failed`, `Skipped`, `Unexecuted`) dynamically as executions complete.

### 6. 📊 Testform Activity Bar Views
Located in the dedicated **Testform Activity Bar** tab:

1. **Explorer (`testform.views.state`):**
   * **Unified Dual-Mode Explorer:** Seamlessly toggles between **State Mode** (`testform.state`) and **Files Mode** (`.feature` source code) via a 1-click header toolbar switch.
   * **Contextual HTML Hub:** Integrated full-screen dashboard synchronized to the active mode (State metrics vs. Files specifications).
   * Hierarchical inspection of managed resources (`testcase`, `testrun`, `testplan`, `bug`, custom data sources, outputs).
   * Visual status badges (e.g., tainted resources, verification checkmarks).
   * **Inspect Resource:** Opens formatted resource state JSON in an editor tab.
   * **Taint / Untaint:** Mark resources for recreation on next apply without terminal typing.
   * **State Remove:** Remove an item from the state ledger (`testform state rm`).
   * **Force Unlock:** Release stale state locks with guided lock ID prompts.
   * **Files Mode Navigation:** Native specification tree of `.feature` source files (`*.case.feature`, `*.run.feature`, `*.plan.feature`, `*.bug.feature`) with direct jump-to-line navigation.

2. **Modules (`testform.views.modules`):**
   * **Declared Modules:** Modules specified in `main.yml` with source URLs and declared outputs.
   * **Installed Modules:** Inspect frozen packages inside `.testform/modules/`.
   * **Providers:** Active provider configurations (`github`, `local`, etc.).
   * **Runtime Environment:** Quick access to `.testform/environment`, active workspace, backend config, and `.testform.lock.hcl`.

3. **Reports (`testform.views.reports`):**
   * One-click triggers for all core Testform reports (`testcase-summary`, `testrun-summary`, `testrun-detailed`, `testplan-summary`, `defects`, `traceability`, `coverage`, `two-dimensional`, `test-case-activity`).
   * Instant export picker for **Markdown**, **Word (.docx)**, **Excel (.xlsx)**, **JSON**, or **CSV**.

### 7. 📑 Specs & Execution Hub (Webview Dashboard)
* Open a full-screen, interactive dashboard via `Testform: Open Test Cases, Runs & Plans Hub`.
* Search, filter by tags, and visualize all specifications across your repository.
* Jump directly to any feature file line or execute targeted speculative plans (`testform plan -target=...`) directly from the UI.

### 8. 🌐 Isolated Workspace Switcher
* View and switch between active workspaces (`default`, `staging`, `production`) from the status bar item `$(layers) Testform: <workspace>`.
* Automatically tracks `.testform/environment`.
* Prompt-based creation (`testform workspace new <name>`) and deletion of isolated test environments.

### 9. ✨ Intelligent Gherkin Formatter
* Format `.feature` files instantly via `Shift+Alt+F` / `editor.action.formatDocument`.
* Automatically aligns Feature, Rule, Background, Scenario, steps (`Given`/`When`/`Then`), DocStrings, and Data Tables.
* Full bilingual keyword support (English and Spanish: `Característica`, `Regla`, `Antecedentes`, `Escenario`, `Dado`, `Cuando`, `Entonces`, `Y`, `Pero`, `Ejemplos`).

---

## ⌨️ Command Palette Catalog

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

## ⚙️ Configuration Settings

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
  "testform.testController.scenarioPlayTarget": "testrun",

  // Target insertion format for scenario targets inside TestRun rules ("tag" | "canonical")
  "testform.testrun.targetFormat": "tag",

  // Trace communication between VS Code and the Testform Language Server
  "testform.trace.server": "off"
}
```

---

## 💡 Code Snippets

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

## 📚 Official Documentation

Comprehensive guides, API specifications, and interactive language references are available at the official portal:

👉 **[https://fromeroc9.github.io/testform-docs/](https://fromeroc9.github.io/testform-docs/)**

---

## 📄 License

This extension is open-source software licensed under the **[Apache-2.0 License](LICENSE)**.
