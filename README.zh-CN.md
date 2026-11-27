<div align="center">

<img src="assets/logo.svg" width="84" height="84" alt="Auto Swarm Logo" />

# Auto Swarm

**为 Google Antigravity 打造的自动蜂群编排全局插件 — 并行 `Gemini 4 Hydrogen` Workers + `Gemini 4 Neon` `@verifier` 终审**

<p>
  <a href="https://github.com/Yanren1225/agy-auto-swarm/actions/workflows/ci.yml"><img src="https://github.com/Yanren1225/agy-auto-swarm/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Zero_Deps-Pure_Plugin-3b82f6?style=flat-square" alt="零运行时依赖" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-1e293b?style=flat-square" alt="支持平台" />
</p>

<p>
  <a href="./README.md">English</a> &nbsp;·&nbsp; <b>简体中文</b>
</p>

[设计背景](#设计背景) · [核心机制](#核心机制) · [快速安装](#快速安装) · [本地开发与发版](#本地开发与发版) · [免责声明](#免责声明)

</div>

---

## 设计背景

每次开新会话都要手敲 `/swarm` 并重复交代模块拆分、模型分配和测试验收非常繁琐；而如果只把规则塞进 `GEMINI.md`，又容易撞上 Antigravity 内置 `swarm` 工具的防偷跑约束——工具层仅在以下 3 种情况放行调用：
1. 用户显式输入了 `/swarm`；
2. **读取的某个 `Skill` 显式指令调用 `swarm`**；
3. 当前会话已有活跃 Swarm。

**Auto Swarm** 将极简常驻路由规则（`rules/AGENTS.md`）与完整编排 SOP 技能（`skills/auto-swarm/SKILL.md`）打包成一个可一键启停的全局插件，在满足官方工具授权路径的前提下，实现稳定、省额度的全自动蜂群调度。

---

## 核心机制

### 1. 复杂度分流矩阵（防止小任务白烧 5 小时额度）

| 任务类型 | 执行模式 | 典型示例 |
| :--- | :--- | :--- |
| **纯问答 / 概念解释 / 查文档** | 单兵直出（不开 Swarm） | 报错解释、源码原理问答 |
| **单文件 / `≤ 2` 个文件小改 / 强耦合串行排查** | 单兵直出（不开 Swarm） | 调样式、修单函数 bug、改配置 |
| **多模块功能 / 跨目录重构 / `≥ 3` 个独立文件并行任务** | **自动激活 Swarm** | 前后端联调新功能、多包迁移、并行开发 + 独立审计 |

> **随时跳过 / 一键开关**：对话里说一句「单兵做 / 别开 swarm / no swarm」即可强制单兵执行；也可在 **Customizations → Plugins** 中一键关闭整个插件。

### 2. 标准蜂群编排流程

1. **Coordinator 初始化**：给蜂群命名，并先调用 `swarm(action="models")` 获取精确的模型标识符。
2. **并行拆解与契约前置**：按模块切出零重叠的文件边界，在 brief 中明确共享接口契约与禁止越界文件，使各 Worker 立即可并行开发。
3. **Hydrogen 并行实现 + 工作区隔离**：所有实现 Worker 统一路由至 **`Gemini 4 Hydrogen`**，并强制开启 **`workspace: "share"`** 独立工作副本，彻底杜绝并发修改踩踏。
4. **先合入再清理**：所有实现 Worker 完成后，先将各 `share` 工作区的改动合并回主工作区并处理集成细节，确认无误后再 `kill` 清理工作区。
5. **强制 Neon `@verifier` 终审**：合并完成后强制派发 **`Gemini 4 Neon`** 的 **`@verifier`**（`workspace: "inherit"`），逐项审查全量 `git diff` 并跑通项目测试 / lint / build 命令；不通过则打回修复复测，全绿后交付总结。

---

## 快速安装

### 环境要求
**零运行时依赖**，开箱即用于 **Antigravity Desktop** 与 **`agy` CLI**（macOS / Windows / Linux），安装后自动热加载、无需重启。

### macOS / Linux（推荐一键脚本）

从 [GitHub Releases](https://github.com/Yanren1225/agy-auto-swarm/releases) 下载并解压最新的 `auto-swarm-v1.0.0.zip`（或克隆仓库：`git clone https://github.com/Yanren1225/agy-auto-swarm.git`），进入目录运行：

```bash
chmod +x install-mac.sh
./install-mac.sh
```

### Windows（PowerShell 一键脚本）

```powershell
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

### 使用 `agy` CLI 安装

```bash
agy plugin install https://github.com/Yanren1225/agy-auto-swarm
```

### 手动安装

也可以直接将 `auto-swarm` 目录复制到：
- **macOS / Linux**：`~/.gemini/config/plugins/auto-swarm`
- **Windows**：`%USERPROFILE%\.gemini\config\plugins\auto-swarm`

### 禁用与卸载

在 Antigravity 的 **Customizations → Plugins** 中随时一键禁用或卸载 **Auto Swarm**，或直接删除 `~/.gemini/config/plugins/auto-swarm` 目录即可完全无痕移除。

---

## 本地开发与发版

```bash
# 语法检查与插件结构单元测试（Node 22+ 内置 test runner，零依赖）
npm run check
npm test

# 打包发布产物与 SHA256 校验文件到 dist/
npm run package
```

推送与 `plugin.json` 中 `version` 一致的 tag（如 `git tag v1.0.0 && git push origin v1.0.0`）后，GitHub Actions 会自动执行测试、打包 `auto-swarm-v<version>.zip` 与 `SHA256SUMS.txt` 并发布 GitHub Release。

---

## 免责声明

> **非官方开源社区项目**  
> **Auto Swarm** 为独立开源社区插件，与 Google LLC 无任何隶属、赞助或官方背书关系。  
> 插件仅包含标准的 Antigravity 声明式配置文件（`plugin.json`、`rules/AGENTS.md`、`skills/auto-swarm/SKILL.md`），零遥测、零数据外传。

## 开源协议

[MIT License](./LICENSE)
