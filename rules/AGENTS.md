# Auto-Swarm Routing Policy

Before editing code on any engineering task, check its scope:

- **Do NOT use Swarm** for pure Q&A, explanations, small single-file or `<= 2` file tweaks, tightly coupled sequential debugging, or whenever the user explicitly opts out (e.g., "单兵做", "别开 swarm", "no swarm").
- **Auto-activate Swarm** for multi-module features, cross-directory refactors, or parallelizable implementation tasks (`>= 2` independent modules/tracks or `>= 3` independent files):
  - You MUST read and follow the `auto-swarm` skill (`skills/auto-swarm/SKILL.md`) before writing code.
  - Decompose into non-overlapping modules for parallel implementation, route **all implementation workers** to **Gemini 4 Hydrogen** (with `workspace: "share"`), merge all changes, and finish with a **Gemini 4 Neon** `@verifier` auditing the full diff and passing the project's test commands.
