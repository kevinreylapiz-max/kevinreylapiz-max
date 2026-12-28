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

# SYNAPSE (v5.2) — Project Overview

## Summary

SYNAPSE is an evolving, local-first AI engineering harness and verification toolkit built on a zero-dependency Node.js 24 core and dual PowerShell 5.1/`pwsh` 7 wrappers (with POSIX `sh` parity). It is designed so any AI — whether a web chat, CLI tool, or agent — can continue real engineering work across multiple repositories without requiring paid API keys. A web chat works through scripts the engineer runs, a coding agent connects over MCP, and both use the same memory, while keeping problem framing, deterministic gates, and ship approval under human control.

## Key Concepts

- **Human-Directed Control & Smart-Guard Bridge:** AI assists with planning, drafting, and analysis, while the engineer owns scope and acceptance. The Smart-Guard Bridge AST-validates scripts before execution, prompts on destructive commands, and automatically redacts secrets from stdout/stderr before telemetry returns to the model.
- **Isolated Project Cells & Context Switchboard:** Per-project Git repositories tracked in `registry.json` keep state, checkpoints, and decisions separated to prevent cross-project context bleed. The Context Switchboard assembles role-specific packets (`boot`, `plan`, `build`, `audit`, `hotfix`) under a hard **13.5 KB** budget with automatic secret/path redaction.
- **Progressive Skills Registry:** **32** modular single-file `skills/*.md` checklists verified with SHA-256 parity and exposed through a compact `<1.5 KB` index so rules load only on demand without prompt bloat.
- **Session Memory (v5.2):** `synapse save` records what was finished and what comes next, `synapse resume` hands it to the next AI together with what changed since. Saving asks first by default and can be undone.
- **Command Center & Living Map (v5.2):** Local browser screen (with an optional token-authenticated `127.0.0.1` server) with **Home** (next step, project checks, one button to copy the context), **Map** (green for what SYNAPSE knows, magenta for the projects, a white signal from a skill to the project that uses it; every point is a real file and shows which files a change would reach), **Library**, and **Settings**. Four themes, keyboard use, and `prefers-reduced-motion` support.
- **Project Factory:** `synapse check` shows what a project is missing for its type, `synapse apply` adds the missing files from templates and never overwrites one.
- **Deterministic Verification Gates:** Single-command `synapse test` suite covering unit tests, Bridge tests, a real browser at three sizes and four themes, and E2E checks, next to a fail-closed **14-check** `doctor` audit, a sanitized `export-public` audit, and a **9-check** UI/privacy QA suite.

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
