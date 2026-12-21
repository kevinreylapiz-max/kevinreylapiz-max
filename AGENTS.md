# AGENTS.md — Portfolio & Execution Contract

Read this before modifying any file in `kevinreylapiz-max`.

## 1. Execution Protocol (External AI + Human API + PowerShell Bridge)
- **Architecture:** External AI plans and reviews; Kevin acts as the **Human API**; PowerShell (`rc` = Run Clipboard; PowerShell 7 `pwsh` parity tracked in `kevinreylapiz-max/synapse-core#10`, Skills Registry tracked in `kevinreylapiz-max/synapse-core#11`) is the local execution bridge.
- **Zero manual steps:** Package inspect, edit, verify, commit, PR, merge, and pull into **one clean copyable PowerShell fence** compatible with both Windows PowerShell 5.1 and PowerShell 7 (`pwsh`).
- **Mandatory auto-copy telemetry:** Every bridge script must build a compact structured report (`=== ... ===`), verify `Set-Clipboard` with a `%TEMP%` fallback file, and print `CLIPBOARD: OK` so Kevin only has to press `Ctrl + V` back into chat.
- **Verified PR flow:** Run `& .\scripts\verify-portfolio.ps1` locally before opening a PR; let `.github/workflows/portfolio-ci.yml` verify and auto squash-merge to `main`, then open `https://github.com/kevinreylapiz-max` for visual confirmation.

## 2. Content & Voice Rules
- **No role-seeking banners:** Never add "open to roles", "open to junior roles", "hire me", "looking for a job", or "available for hire" slogans anywhere in `README.md`, `docs/`, or SVGs.
- **No fake UI mockups or fluff strips:** Never re-introduce synthetic SVG app mockups (`preview-*`), uncontextualized floating metric strips (`proof-strip`), or SVGs that duplicate plain Markdown text. Attach every number (`11-check`, `12-check`, `23/23`, `320 hrs`) directly to what it measures.
- **Humanized prose:** Plain, direct engineering copy with zero buzzwords. Location and academic metadata sit at the bottom hairline of the hero banner, never above the name.
- **No fake activity automation:** Never add automated commits or contribution-graph farming scripts unless Kevin explicitly requests them. `.github/workflows/contrib-gallery.yml` only syncs real GitHub stats daily.
- **Evidence-based claims only:** Never invent metrics, accuracy numbers, contact info, or unreleased features. Keep all 5 featured projects visible directly in `README.md`, reserving `<details>` only for optional deep diagrams.

## 3. Visual System (Real Data + Living Hero)
- **Exactly 4 core SVGs in `assets/`:**
  - `profile-cover-{dark,light}.svg`: Living **name-first** hero (`880x198`) with seamless CSS contour waves, traveling comet pulse (`pathLength="100"`), sheen underline, breathing dot, zero SMIL, and `@media (prefers-reduced-motion: reduce)`.
  - `doc-header-{dark,light}.svg`: Minimal calm static header used across `docs/` and `evidence/` sub-pages.
- **Strict 13-token SVG palettes (no stray hex, `rgb()`, or `hsl()`):**
  - Dark (`*-dark.svg`): `#080B12`, `#0E1420`, `#141C2B`, `#1B2436`, `#222E44`, `#334566`, `#F0F6FC`, `#C6D3E3`, `#8A9BB5`, `#38BDF8`, `#0C2438`, `#818CF8`, `#34D399`
  - Light (`*-light.svg`): `#F7F9FC`, `#FFFFFF`, `#EEF2F8`, `#E2E8F0`, `#CBD5E1`, `#94A3B8`, `#0F172A`, `#334155`, `#475569`, `#0284C7`, `#E0F2FE`, `#4F46E5`, `#059669`
- **Typography & motion:** Minimum SVG `font-size` is `11.5px`. Zero SMIL (`<animate*>`). Every CSS `@keyframes` animation must include `@media (prefers-reduced-motion: reduce)` and `transform-box: fill-box` on scale/rotate transforms. No XML comments inside SVGs.
- **Whole-repo unity:** Sub-pages in `docs/`, `evidence/`, and `AGENTIC_WORKFLOW.md` keep `<!-- PORTFOLIO-NAV-START -->` and `<!-- PORTFOLIO-FOOTER-START -->`. No `img.shields.io` badges.

## 4. Key Integrations & Deliverables
- **Live Engineering Dashboard:** `.github/workflows/contrib-gallery.yml` pins `kevinreylapiz-max/contrib-artifacts@v1.3.3` using plugin `22-live-engineering-dashboard` (`ai-systems-lab` / `Slate Cyan`, clean mode) with optional `GH_STATS_TOKEN` (`read:user` PAT) for fresh private commits and byte-weighted languages. Interactive arcade demo stays in `https://kevinreylapiz-max.github.io/contrib-artifacts/`.
- **Harvard ATS resume:** `docs/RESUME.md`, printable `docs/resume/resume.html`, and 1-page selectable-text `docs/resume/Kevin_Rey_Lapiz_Resume.pdf` (Times New Roman `8.9pt` compact tier, indexed in `docs/INDEX.md`).

## 5. Quality Gate
Run inside every edit script before pushing:
`pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify-portfolio.ps1` (or `powershell` on Windows PowerShell 5.1).
