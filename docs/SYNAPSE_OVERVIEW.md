<!-- PORTFOLIO-NAV-START -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/doc-header-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/doc-header-light.svg" />
  <img width="100%" src="../assets/doc-header-dark.svg" alt="Kevin Rey Lapiz Engineering Archive" />
</picture>

<p align="center">
  <a href="../README.md"><strong>&larr; Profile</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/INDEX.md">Docs Index</a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/RESUME.md">Resume</a>
  &nbsp;&#183;&nbsp;
  <strong>SYNAPSE</strong>
  &nbsp;&#183;&nbsp;
  <a href="../docs/CACAOGUARD_OVERVIEW.md">CacaoGuard</a>
  &nbsp;&#183;&nbsp;
  <a href="../AGENTIC_WORKFLOW.md">Workflow</a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app">Live Site &nearr;</a>
</p>

---
<!-- PORTFOLIO-NAV-END -->

# SYNAPSE (v7.2) — Project Overview

## Summary

SYNAPSE is an evolving, local-first AI engineering harness and verification toolkit built on a zero-dependency Node.js 24 core and dual PowerShell 5.1/`pwsh` 7 wrappers (with POSIX `sh` parity). It is designed so any AI — whether a web chat, CLI tool, or agent — can continue real engineering work across multiple repositories without requiring paid API keys. A web chat works through scripts the engineer runs, a coding agent connects over MCP, and both use the same memory, while keeping problem framing, deterministic gates, and ship approval under human control.

## Key Concepts

- **Human-Directed Control & Smart-Guard Bridge:** AI assists with planning, drafting, and analysis, while the engineer owns scope and acceptance. The Smart-Guard Bridge AST-validates scripts before execution, prompts on destructive commands, and automatically redacts secrets from stdout/stderr before telemetry returns to the model.
- **Isolated Project Cells & Context Switchboard:** Per-project Git repositories tracked in `registry.json` keep state, checkpoints, and decisions separated to prevent cross-project context bleed. The Context Switchboard assembles role-specific packets (`boot`, `plan`, `build`, `audit`, `hotfix`) under a hard **13.5 KB** budget with automatic secret/path redaction.
- **Progressive Skills Registry:** **38** modular single-file `skills/*.md` checklists verified with SHA-256 parity and exposed through a compact `<1.5 KB` index so rules load only on demand without prompt bloat. Own skills can be added; they are checked for secrets and risky orders first.
- **Session Memory and Lessons:** `synapse save` records what was finished and what comes next, `synapse resume` hands it to the next AI together with what changed since. When something failed and a fix was found, it becomes a lesson that returns when the same error or a fitting task appears, also in other projects once I allow it.
- **Continue with Any AI (v7):** SYNAPSE finds the AI programs on the computer and opens them in the project with a first message. Programs come from a fixed table, and the task never passes through a shell. For web chats the context is copied.
- **Workspace (v7):** a local browser app with **Home** (next step and one button), a page for each project, a live **Knowledge Graph** (projects, skills, lessons and files with their real connections), a **Factory** (plan, build, test, review, ship, maintain, each with its proof), a **Library**, reports to the phone, and a paired phone that can read and save through a private network but cannot start anything. Light and dark theme, keyboard use, and `prefers-reduced-motion` support.
- **Project Factory:** new projects from an idea, a folder or a repository. `synapse check` shows what a project is missing for its type, `synapse apply` adds the missing files from templates and never overwrites one.
- **Install, Update and Backup (v7.2):** a Windows installer that needs no administrator, checks what it downloads and brings Node.js when it is missing. `synapse update` copies the memory first, swaps the program part by part, tries the new version and returns to the one before after a failure or a power cut. The tests stop it at every step and compare every file. Backups can be locked with a password.
- **Look Back (v7.2):** `synapse week` shows what was finished, what stands still and which errors came back, from saves, commits and script runs. Nothing is sent anywhere.
- **Deterministic Verification Gates:** one `synapse test` for unit tests, Bridge tests, a real browser at three sizes and two themes, and end-to-end checks, next to a fail-closed `doctor`, a sanitized `export-public` audit, and a **9-check** UI and privacy suite. CI also runs the Bridge on real Windows PowerShell 5.1.

## How it changed

| Version | What it brought |
| :--- | :--- |
| 5.2 | A living map and a mark |
| 6.0 | Lessons across projects, a manual, setup in one step |
| 7.0 | A workspace for any AI, a knowledge graph, a factory line, phone access, own skills, a new identity |
| 7.2 | An icon and a window of its own, an installer, updates that undo themselves, locked backups, a weekly look back |
| Next | A month of daily use on my own projects, fixing only what gets in the way. Then I decide about opening it to other people |

## Boundaries & Mindset

SYNAPSE is an ongoing engineering system built around stability, maintainability, and scale — not a "finished" product or a claim of full autonomy. Core implementation, prompts, and project cells remain private while the architecture continues to mature; constructive critique and ideas on multi-AI workflows and guardrails are always welcome.

## Related Documentation

- [Portfolio](../README.md)
- [Resume](RESUME.md)
- [Engineering Philosophy](ENGINEERING_PHILOSOPHY.md)
- [Agentic Workflow](../AGENTIC_WORKFLOW.md)
- [Workflow Diagram](../assets/diagrams/synapse-workflow.mmd)

<!-- PORTFOLIO-FOOTER-START -->

---

<p align="center">
  <a href="../docs/RESUME.md">&larr; Resume</a>
  &nbsp;&#183;&nbsp;
  <a href="../README.md"><strong>&uarr; Back to Profile</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/CACAOGUARD_OVERVIEW.md">CacaoGuard Overview &rarr;</a>
</p>
<!-- PORTFOLIO-FOOTER-END -->
