# AGENTS.md — SYNAPSE Human-API & Portfolio Contract

Read this before modifying any file in `kevinreylapiz-max`.

## 1. Execution Protocol (External AI + Human API + PowerShell Bridge)
- **Architecture:** The AI acts as the external brain; Kevin acts as the **Human API**; Windows PowerShell 5.1 (`rc` = Run Clipboard) is the local execution bridge.
- **Zero manual steps:** Never ask Kevin to open Notepad, hand-edit files, or manually click Merge on GitHub. Package inspect, edit, verify, commit, merge, and push into **one clean copyable PowerShell fence** with no nested backtick code blocks.
- **Mandatory auto-copy telemetry:** Every bridge script must build a compact structured report (`=== ... ===`), verify `Set-Clipboard` with a `%TEMP%` fallback file, and print `CLIPBOARD: OK` so Kevin only has to press `Ctrl + V` back into chat.
- **Ship-first to `main`:** Do not pause on preview branches. Run `& .\scripts\verify-portfolio.ps1` inside the script; once exit code is `0`, commit and push straight to `main` (or let `.github/workflows/portfolio-ci.yml` auto squash-merge verified PRs) and open `https://github.com/kevinreylapiz-max` so Kevin inspects live production and requests revisions if needed.

## 2. Content & Voice Rules
- **No role-seeking banners:** Never add "open to roles", "open to junior roles", "hire me", "looking for a job", or "available for hire" slogans anywhere in `README.md` or SVGs.
- **Evidence-based claims only:** Never invent metrics, accuracy numbers, or unreleased features. Preserve real facts in `docs/` and `evidence/`.
- **Audience:** Plain-English summary first (recruiters/managers), concrete architecture & stack right after (CS/IT engineers).
- **Open front page:** Keep featured projects visible directly in `README.md`. Reserve `<details>` only for optional deep diagrams.

## 3. Visual System (AI Systems Lab v5)
- **Strict 13-token SVG palettes (no stray hex, `rgb()`, or `hsl()`):**
  - Dark (`*-dark.svg`): `#080B12`, `#0E1420`, `#141C2B`, `#1B2436`, `#222E44`, `#334566`, `#F0F6FC`, `#C6D3E3`, `#8A9BB5`, `#38BDF8`, `#0C2438`, `#818CF8`, `#34D399`
  - Light (`*-light.svg`): `#F7F9FC`, `#FFFFFF`, `#EEF2F8`, `#E2E8F0`, `#CBD5E1`, `#94A3B8`, `#0F172A`, `#334155`, `#475569`, `#0284C7`, `#E0F2FE`, `#4F46E5`, `#059669`
- **Typography & motion:** Minimum SVG `font-size` is `11.5px`. Zero SMIL (`<animate*>`). Any CSS `@keyframes` animation must include `@media (prefers-reduced-motion: reduce)`.
- **Whole-repo unity:** Every sub-page in `docs/`, `evidence/`, and `AGENTIC_WORKFLOW.md` keeps the `<!-- PORTFOLIO-NAV-START -->` header and `<!-- PORTFOLIO-FOOTER-START -->` reading chain. No `img.shields.io` badges.

## 4. Quality Gate
Run inside every edit script before pushing:
```powershell
& .\scripts\verify-portfolio.ps1
```
