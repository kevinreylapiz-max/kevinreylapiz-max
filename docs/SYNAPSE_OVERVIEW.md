<!-- PROFILE-NAV -->
<p align="left">
  <a href="../README.md"><img src="https://img.shields.io/badge/%E2%86%90_Back_to_Profile-0d1117?style=flat-square&logo=github&logoColor=white" alt="Back to Profile" /></a>
  <a href="RESUME.md"><img src="https://img.shields.io/badge/Resume-8957e5?style=flat-square" alt="Resume" /></a>
  <a href="CACAOGUARD_PORTAL.md"><img src="https://img.shields.io/badge/CacaoGuard-238636?style=flat-square" alt="CacaoGuard" /></a>
  <a href="SYNAPSE_OVERVIEW.md"><img src="https://img.shields.io/badge/SYNAPSE-1f6feb?style=flat-square" alt="SYNAPSE" /></a>
  <a href="OJT_EXPERIENCE.md"><img src="https://img.shields.io/badge/ISP_OJT-bc4c00?style=flat-square" alt="OJT" /></a>
  <a href="INDEX.md"><img src="https://img.shields.io/badge/All_Docs-30363d?style=flat-square" alt="Docs Index" /></a>
</p>
<!-- /PROFILE-NAV -->

# SYNAPSE — Project Overview

## Summary

SYNAPSE is an evolving, human-directed AI engineering harness and verification toolkit built in PowerShell and JSON. It keeps problem framing, prior-art lookup, deterministic checks, and final ship approval under human control.

## Key Concepts

- **Human-Directed Control:** AI assists with planning, drafting, and analysis, while the engineer defines scope, runs shell checks, inspects evidence, and owns final acceptance at every ship gate.
- **Isolated Project Cells:** Per-project Git repositories tracked through a central JSON registry (`registry.json`) that keep checkpoints, decisions, and work items separated across projects (such as CacaoGuard and SafeFileOrganizer) to prevent cross-project context bleed.
- **Deterministic Assembly & Verification:** Manifest-driven context/kernel builds verified with SHA-256 byte-parity checks, paired with reusable **ADB (`uiautomator`)** UI smoke-testing primitives (`window_dump.xml`, `logcat`, and screenshot checks).
- **Three-View Read-Only Command Center (v3.8):** Local browser interface combining **Command Deck** (cell status and packet builder), **Living Brain** (interactive architecture/dependency graph), and **Memory & Governance** (decisions, observations, backlog, and skills) with keyboard `Ctrl+K` navigation, `tablist`/`tabpanel` ARIA wiring, tokenized CSS, and `prefers-reduced-motion` support.
- **JIT Skills & Automated Verification Gates:** Modular single-file `skills/*.md` checklists loaded within packet budgets, paired with a fail-closed 11-check `doctor` audit, a 12-check automated QA suite (syntax, data contract, full-stylesheet CSS token audit, ARIA/assets, privacy scan, headless browser E2E, geometry, routing, and packet contracts), and outbound secret/path redaction.

## Boundaries

SYNAPSE is an active engineering system in development, not a claim of full autonomy or guaranteed output correctness. Core implementation, prompts, and project cells remain private.

## Related Documentation

- [Portfolio](../README.md)
- [Resume](RESUME.md)
- [Engineering Philosophy](ENGINEERING_PHILOSOPHY.md)
- [Agentic Workflow](../AGENTIC_WORKFLOW.md)
- [Workflow Diagram](../assets/diagrams/synapse-workflow.mmd)