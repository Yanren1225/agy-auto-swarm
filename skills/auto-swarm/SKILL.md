---
name: auto-swarm
description: >-
  Orchestrate multi-module, cross-directory, or parallelizable coding tasks with
  Antigravity's native Swarm tool: decompose into parallel non-overlapping
  tracks, run all implementation workers on Gemini 4 Hydrogen in isolated share
  workspaces, merge safely, and conclude with a Gemini 4 Neon @verifier auditing
  the full diff and passing tests. Use whenever a task can be split into
  parallel modules/files unless the user explicitly opts out.
---

# Auto-Swarm Orchestration SOP

This skill explicitly instructs you to call the `swarm` tool to orchestrate parallel engineering work.

## 1. Eligibility Check (Avoid Burning Quota)

Do **NOT** start a swarm if any of the following apply:
- Pure Q&A, conceptual explanation, or documentation lookup.
- Small single-file or `<= 2` file edits, or tightly coupled sequential debugging.
- The user explicitly opts out (e.g., "单兵做", "别开 swarm", "no swarm").

Otherwise, when the task spans `>= 2` independent modules/tracks or `>= 3` independent files that benefit from parallel implementation and independent verification, execute the workflow below.

## 2. Coordinator Initialization

1. Keep the main session as **Coordinator**. Do not directly edit files owned by implementation workers while they are running.
2. Give the swarm a clear title: `swarm(action="title", title="<concise task title>")`.
3. Call `swarm(action="models")` once to get the exact accepted model names/IDs for **Gemini 4 Hydrogen** and **Gemini 4 Neon**.

## 3. Parallel Decomposition & Worker Dispatch

1. **Design clean boundaries first**:
   - Split the task into independent modules or tracks with **zero file-ownership overlap**.
   - Define any shared interfaces, schemas, or contracts upfront in each worker's brief so workers can execute **in parallel immediately** without waiting on each other.
2. **Spawn all independent implementation workers in parallel** via `swarm(action="add", ...)`:
   - `name`: descriptive lowercase kebab-case role name (e.g., `api-worker`, `ui-worker`, `db-worker`; or use `tasks` for homogeneous sharded slices).
   - `model`: **Gemini 4 Hydrogen** (using the exact accepted string from `swarm(action="models")`). Every implementation worker MUST use Gemini 4 Hydrogen unless the user explicitly overrides it.
   - `workspace`: **`"share"`** (mandatory for every worker that edits files or runs builds, so concurrent workers never overwrite each other's files).
   - `brief`: include:
     - Goal and exact **Owned Files / Directories**;
     - **Forbidden Files** (owned by other workers);
     - Shared interface/contract assumptions;
     - Local checks to run before reporting done;
     - Clear definition of done.
3. Wait reactively for workers to complete on the board; do not poll in loops.
4. If a worker hits quota or capacity limits, use `swarm(action="model", ...)` to switch models rather than killing and recreating it.

## 4. Safe Merge Before Cleanup

1. Once implementation workers finish, review their summaries and **land/merge every `share` workspace's changes into the Coordinator's working copy first**.
2. Resolve any integration glue or cross-module wiring in the merged working copy.
3. **Never call `swarm(action="kill")`** on an author worker before its changes are safely merged into the Coordinator's working copy (`kill` permanently deletes its `share` workspace).
4. After all implementation changes are merged, clean up finished implementation workers with `swarm(action="kill")`.

## 5. Mandatory Verification Gate (`@verifier` on Gemini 4 Neon)

Before reporting task completion to the user, ALWAYS spawn a dedicated `@verifier`:

- `name`: `"verifier"`
- `model`: **Gemini 4 Neon** (using the exact accepted string from `swarm(action="models")`)
- `workspace`: `"inherit"` (inspects the final merged working copy)
- `brief`:
  1. Inspect the full `git diff` (and untracked/new files) across all merged modules for logic bugs, regressions, edge cases, interface mismatches, and unintended edits.
  2. Discover and run the project's relevant test, typecheck, lint, and/or build commands and confirm they **all pass**.
  3. Report concrete verification results: exact commands executed, pass/fail output, and any defects found (with file paths and line numbers).

### Handling Verification Failures
- If `@verifier` finds bugs or failing tests, do **not** claim completion. Dispatch targeted fix work (preferring a `Gemini 4 Hydrogen` worker with `workspace: "share"` for multi-file fixes, or fixing small integration glue directly), merge, and have `@verifier` re-verify until all checks pass.

## 6. Final Cleanup & Handoff

1. Once `@verifier` confirms the diff is clean and tests pass, call `swarm(action="kill", name="verifier")`.
2. Present a concise summary to the user covering:
   - Module breakdown & what each worker implemented;
   - Key files changed;
   - `@verifier` diff review conclusion and exact test commands that passed.
