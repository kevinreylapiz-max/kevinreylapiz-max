<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/profile-cover-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/profile-cover-light.svg" />
  <img width="100%" src="assets/profile-cover-dark.svg" alt="Kevin Rey Lapiz - Full-Stack, Android and Applied AI Engineer" />
</picture>

<p align="center">
  <a href="#featured-projects"><strong>Projects</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="#live-activity">Activity</a>
  &nbsp;&#183;&nbsp;
  <a href="#how-i-build">How I Build</a>
  &nbsp;&#183;&nbsp;
  <a href="#capabilities">Capabilities</a>
  &nbsp;&#183;&nbsp;
  <a href="#background-and-links">Background</a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md"><strong>Resume</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/resume/Kevin_Rey_Lapiz_Resume.pdf">PDF</a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app"><strong>Live Site &#8599;</strong></a>
</p>

---

## Featured Projects

**01 &#183; SYNAPSE (v5.0) &#8212; Local-First AI Engineering Harness** *(Private source)*<br />
Zero-API, zero-npm-dependency harness that lets any AI (chat, CLI, or agent) continue scoped work across isolated Git cells without context bleed or broken guardrails.<br />
*Details:* **13.5 KB** budgeted Context Switchboard with auto secret redaction, **17 SHA-256** JIT skills (`<1.5 KB` index), AST-validated Smart-Guard Bridge, **10-form** Living Engineering Brain (`Radial`, `Circuit PCB`, `Chord Wheel`, `Blast Tree`, `Gov Helix` &amp; more), **14-check** Doctor audit, and **13-check** UI/privacy QA + unit/E2E suites.<br />
*Stack:* Node.js 24 (0 deps) &#183; PowerShell 5.1/7 &#183; JSON &#183; Canvas 2D &#183; Accessible UI &#183; Headless E2E<br />
[Read Overview](docs/SYNAPSE_OVERVIEW.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Evidence Samples](evidence/sample-checkpoint.md)

<br />

**02 &#183; CacaoGuard &#8212; Offline Vision Android App** *(Private source)*<br />
Defended BSCS thesis. Detects cacao pods directly on Android devices without internet access and stores local history and field maps automatically.<br />
*Details:* Public showcase portal verified with **23/23** automated checks.<br />
*Stack:* Kotlin &#183; Jetpack Compose &#183; TFLite (YOLOv10n) &#183; Room &#183; OSMDroid &#183; Astro<br />
[Open Live Portal &#8599;](https://cacaoguard.cacaoguard.workers.dev) &#183; [Overview](docs/CACAOGUARD_OVERVIEW.md)

<br />

**03 &#183; SpendLore &#8212; Production Expense Journal** *(Private source)*<br />
Deployed web application tracking daily expenses in Philippine Peso (&#8369;) with visual trends, date-range exports, and per-account database isolation.<br />
*Details:* TOTP 2-step sign-in, PostgreSQL Row-Level Security (RLS), optional AI insights, and GitHub Actions CI.<br />
*Stack:* React &#183; TypeScript &#183; Vite &#183; Supabase &#183; Playwright<br />
[Open Live App &#8599;](https://spendlore.vercel.app) &#183; [Resume Summary](docs/RESUME.md)

<br />

**04 &#183; [SafeFileOrganizer](https://github.com/kevinreylapiz-max/SafeFileOrganizer)** *(Open Source &#183; v0.1.2)*<br />
Safety-first Python CLI with **zero deletion**, dry-run HTML/CSV reports, SHA-256 duplicate detection, rollback/undo, and an optional Windows Cute Army Companion desktop app.<br />
*Stack:* Python (stdlib) &#183; PySide6 Companion &#183; unittest<br />
[Repository](https://github.com/kevinreylapiz-max/SafeFileOrganizer) &#183; [Releases](https://github.com/kevinreylapiz-max/SafeFileOrganizer/releases)

<br />

**05 &#183; [contrib-artifacts](https://github.com/kevinreylapiz-max/contrib-artifacts)** *(Open Source &#183; v1.3.4)*<br />
Zero-SMIL, dual-theme GitHub contribution SVG plugin engine (**22 designs**), bounds verifier, data-reactive rotator, and composite GitHub Action.<br />
*Stack:* Node.js &#183; JavaScript &#183; SVG/CSS &#183; GitHub Actions &#183; node:test<br />
[Repository](https://github.com/kevinreylapiz-max/contrib-artifacts) &#183; [Pages Arcade &#8599;](https://kevinreylapiz-max.github.io/contrib-artifacts/)

---

## Live Activity

Real GitHub activity synced daily by [contrib-artifacts@v1.3.4](https://github.com/kevinreylapiz-max/contrib-artifacts/releases/tag/v1.3.4) (22-live-engineering-dashboard) &#8212; combining a 52-week heatmap, activity mix, top languages, and rolling weekly cadence.

<a href="https://github.com/kevinreylapiz-max/contrib-artifacts">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/contrib/active-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/contrib/active-light.svg" />
  <img width="100%" src="assets/contrib/active-dark.svg" alt="Live GitHub engineering dashboard with 52-week heatmap, activity mix, top languages, and weekly cadence" />
</picture>
</a>

---

## How I Build

AI speeds up planning and diffs; **written specs, automated checks, and human review** keep the output reliable.

1. **Define spec** &#8212; scope, constraints, and acceptance checks.
2. **Plan with AI** &#8212; small explicit steps before touching files.
3. **Build scoped diffs** &#8212; isolated branch per task.
4. **Verify gates** &#8212; doctor audit, QA suite, XML/link checks, and CI.
5. **Ship after review** &#8212; merge only when checks pass and live output looks right.

<details>
  <summary><strong>Inspect architecture flowcharts (Mermaid)</strong> &#8212; SYNAPSE loop &amp; CacaoGuard data flow</summary>

<br />

```mermaid
flowchart LR
    A[01 Human Spec<br/>Scope &amp; Constraints] --> B[02 Planner AI<br/>Fenced Prompt &amp; Audit]
    B --> C[03 Executor AI<br/>Scoped Branch Diff]
    C --> D{04 Deterministic Gates<br/>QA &middot; Doctor &middot; CI}
    D -- Fail --> E[Diagnose &amp; Patch]
    E --> C
    D -- Pass --> F[05 Human Ship Gate<br/>Evidence &amp; Merge]
```

```mermaid
flowchart LR
    A[Camera or image input] --> B[Android application]
    B --> C[On-device TensorFlow Lite inference]
    C --> D[Location-tagged detections]
    D --> E[Local detection history<br/>Room]
    D --> F[Map views<br/>OSMDroid]
    B -. backend services .-> G[Supabase]
    G -. public showcase .-> H[Astro Portal<br/>Cloudflare Workers]
```

</details>

---

## Capabilities

| Domain | Stack &amp; Focus |
| :--- | :--- |
| **01 &#183; Applied AI &amp; Vision** | On-device YOLOv10n (TFLite), Roboflow, Ultralytics, dataset evaluation, deterministic AI-assisted workflows |
| **02 &#183; Web &amp; Interface Systems** | React, TypeScript, JavaScript, Vite, Astro, Jetpack Compose, design tokens, ARIA accessibility, dark/light SVG systems |
| **03 &#183; Mobile &amp; Desktop** | Kotlin, Android, MVVM, Hilt, CameraX, Room, OSMDroid, Leaflet, Python (stdlib), PySide6 |
| **04 &#183; Backend, Data &amp; Ops** | Node.js, Express, PHP, Supabase, PostgreSQL (RLS), SQL, SQLite, MySQL, TOTP MFA, Cloudflare Workers, Vercel, Playwright, Vitest, unittest, node:test, ADB uiautomator, Git, GitHub Actions, PowerShell |

---

## Background and Links

| Area | Details |
| :--- | :--- |
| **Field Training / OJT (320 hrs)** | **DJTAL Network and Data Solution** (Tubigon, Bohol) &#8212; fiber-optic, multi-core &amp; UTP cabling, residential/commercial installs, and field troubleshooting ([OJT Notes](docs/OJT_EXPERIENCE.md)) |
| **Leadership &amp; Service** | **Naval ROTC Officer**, BISU Clarin &#8212; Junior Staff Instructor (AY 2026&#8211;2027), Bn N3 &amp; Bn N5; Philippine Navy Reserve Force ([Resume](docs/RESUME.md)) |
| **Resume &amp; Archive** | [1-Page ATS Resume (PDF)](docs/resume/Kevin_Rey_Lapiz_Resume.pdf) &#183; [Markdown Resume](docs/RESUME.md) &#183; [Docs Index](docs/INDEX.md) &#183; [Engineering Philosophy](docs/ENGINEERING_PHILOSOPHY.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Sample Checkpoint](evidence/sample-checkpoint.md) &#183; [Sample Smoke Report](evidence/sample-smoke-report.md) |

<p align="center">
  <a href="mailto:kevinreylapiz@gmail.com"><strong>kevinreylapiz@gmail.com</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app"><strong>kevinreylapiz.vercel.app &#8599;</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md">Resume</a>
  &nbsp;&#183;&nbsp;
  <a href="https://github.com/kevinreylapiz-max">GitHub</a>
  &nbsp;&#183;&nbsp;
  Clarin, Bohol, Philippines
</p>
