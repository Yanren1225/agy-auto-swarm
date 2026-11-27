<div align="center">

<img src="assets/logo.svg" width="84" height="84" alt="Auto Swarm Logo" />

# Auto Swarm

**Automatic Native Swarm Orchestration Plugin for Google Antigravity — Parallel Gemini 4 Hydrogen Workers + Gemini 4 Neon `@verifier`**

<p>
  <a href="https://github.com/Yanren1225/agy-auto-swarm/actions/workflows/ci.yml"><img src="https://github.com/Yanren1225/agy-auto-swarm/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Zero_Deps-Pure_Plugin-3b82f6?style=flat-square" alt="Zero Runtime Dependencies" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-1e293b?style=flat-square" alt="Platform" />
</p>

<p>
  <b>English</b> &nbsp;·&nbsp; <a href="./README.zh-CN.md">简体中文</a>
</p>

[Why This Exists](#why-this-exists) · [How It Works](#how-it-works) · [Quick Install](#quick-install) · [Development & Release](#development--release) · [Disclaimer](#disclaimer)

</div>

---

## Why This Exists

Typing `/swarm` with detailed module-splitting, model-routing, and verification instructions in every new Antigravity session gets repetitive fast. Putting raw instructions only into `GEMINI.md` often fails because Antigravity's native `swarm` tool only authorizes activation when:
1. the user explicitly invokes `/swarm`,
2. **a skill the agent reads explicitly instructs calling `swarm`**, or
3. a swarm is already active.

**Auto Swarm** packages a tiny always-on routing rule (`rules/AGENTS.md`) together with a complete orchestration skill (`skills/auto-swarm/SKILL.md`) into a single toggleable global plugin — giving you reliable, quota-safe Swarm automation across every new conversation.

---

## How It Works

### 1. Quota-Safe Complexity Routing

| Task Scope | Mode | Examples |
| :--- | :--- | :--- |
| **Q&A / explanations / doc lookups** | Solo (no Swarm) | Error explanation, architecture questions |
| **Single-file or `<= 2` file tweaks / tightly coupled debugging** | Solo (no Swarm) | CSS tweak, small bug fix, config update |
| **Multi-module features / cross-directory refactors / `>= 3` independent files** | **Auto Swarm** | Full-stack feature, multi-package migration, parallel test + audit |

> **Instant Escape Hatch**: Say `"no swarm"` / `"单兵做"` / `"别开 swarm"` in any message to force solo execution, or toggle the plugin off with one click under **Customizations → Plugins**.

### 2. Orchestration Pipeline

1. **Coordinator Init**: Names the swarm and calls `swarm(action="models")` to resolve exact model IDs.
2. **Parallel Decomposition**: Splits work into zero-overlap file/module boundaries with shared contracts defined upfront.
3. **Hydrogen Implementation Workers**: Spawns all independent workers in parallel on **`Gemini 4 Hydrogen`** with mandatory **`workspace: "share"`** isolation so concurrent edits and builds never collide.
4. **Safe Merge Before Cleanup**: Merges every `share` workspace back into the Coordinator's working copy **before** calling `swarm(action="kill")`.
5. **Mandatory Neon `@verifier` Gate**: Spawns `@verifier` on **`Gemini 4 Neon`** (`workspace: "inherit"`) to audit the full `git diff` and run the project's test/lint/build commands until everything passes.

---

## Quick Install

### Zero Runtime Dependencies
Works out of the box on **Antigravity Desktop** and **`agy` CLI** (macOS / Windows / Linux). No restart required.

### macOS / Linux (Recommended)

Download and extract the latest `auto-swarm-v1.0.0.zip` from [GitHub Releases](https://github.com/Yanren1225/agy-auto-swarm/releases) (or clone this repo: `git clone https://github.com/Yanren1225/agy-auto-swarm.git`), then run:

```bash
chmod +x install-mac.sh
./install-mac.sh
```

### Windows (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

### Install via `agy` CLI

```bash
agy plugin install https://github.com/Yanren1225/agy-auto-swarm
```

### Manual Install

Copy the `auto-swarm` folder directly to:
- **macOS / Linux**: `~/.gemini/config/plugins/auto-swarm`
- **Windows**: `%USERPROFILE%\.gemini\config\plugins\auto-swarm`

### Uninstall / Toggle

Open **Customizations → Plugins → Auto Swarm** in Antigravity to disable or uninstall anytime, or remove `~/.gemini/config/plugins/auto-swarm`.

---

## Development & Release

```bash
# Syntax & manifest / skill validation tests (Node 22+ built-in test runner)
npm run check
npm test

# Build release zip + SHA256SUMS.txt into dist/
npm run package
```

Pushing a version tag matching `plugin.json` (e.g. `git tag v1.0.0 && git push origin v1.0.0`) automatically triggers GitHub Actions to run all checks, build `auto-swarm-v<version>.zip` + `SHA256SUMS.txt`, and publish a GitHub Release.

---

## Disclaimer

> **Unofficial Community Project**  
> **Auto Swarm** is an independent open-source community plugin and is **not** affiliated with, endorsed by, sponsored by, or officially supported by Google LLC.  
> It consists solely of standard Antigravity plugin configuration files (`plugin.json`, `rules/AGENTS.md`, `skills/auto-swarm/SKILL.md`) and sends zero telemetry.

## License

[MIT License](./LICENSE)
