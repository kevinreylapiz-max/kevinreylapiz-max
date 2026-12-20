<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/profile-cover-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/profile-cover-light.svg" />
  <img width="100%" src="assets/profile-cover-dark.svg" alt="Kevin Rey Lapiz - Full-Stack, Android and Applied AI Engineer" />
</picture>

<p align="center">
  <a href="#featured-projects"><strong>Projects</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="#how-i-build">How I Build</a>
  &nbsp;&#183;&nbsp;
  <a href="#capabilities">Capabilities</a>
  &nbsp;&#183;&nbsp;
  <a href="#background-and-links">Background</a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md"><strong>Resume</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/INDEX.md">All Docs</a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app"><strong>Live Site &#8599;</strong></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-strip-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/proof-strip-light.svg" />
  <img width="100%" src="assets/proof-strip-dark.svg" alt="Verified engineering proof summary" />
</picture>

---

## Featured Projects

<a href="docs/SYNAPSE_OVERVIEW.md">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-synapse-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/preview-synapse-light.svg" />
  <img width="100%" src="assets/preview-synapse-dark.svg" alt="SYNAPSE workstation architecture preview" />
</picture>
</a>

**01 &#183; SYNAPSE (v3.8) &#8212; Deterministic Multi-AI Engineering Workspace** *(Private source)*<br />
Isolates multiple coding repositories and gates AI-assisted changes behind automated health audits, secret filtering, and headless QA before anything merges.<br />
*Architecture:* Isolated Git cells, read-only dashboard (**Command Deck**, **Living Brain**, **Memory**), `Ctrl+K` keyboard navigation, 11-check doctor audit, and 12-check automated QA suite.<br />
`PowerShell` &#183; `Node.js` &#183; `JSON` &#183; `Accessible UI` &#183; `Headless QA`<br />
[Read Overview](docs/SYNAPSE_OVERVIEW.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Evidence Samples](evidence/sample-checkpoint.md)

<br />

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://cacaoguard.cacaoguard.workers.dev">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-cacaoguard-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-cacaoguard-light.svg" />
          <img width="100%" src="assets/preview-cacaoguard-dark.svg" alt="CacaoGuard offline computer vision scanner preview" />
        </picture>
      </a>
      <h4>02 &#183; CacaoGuard &#8212; Offline Vision Android App</h4>
      <p><strong>Defended BSCS thesis.</strong> Runs cacao pod detection directly on Android phones with <strong>zero internet required</strong>, saving local history and field maps automatically.</p>
      <p><em>Stack:</em> <code>Kotlin</code> &#183; <code>Jetpack Compose</code> &#183; <code>TFLite (YOLOv10n)</code> &#183; <code>Room</code> &#183; <code>OSMDroid</code> &#183; <code>Astro</code><br />
      Public showcase portal verified with <strong>23/23</strong> automated checks.</p>
      <p><a href="https://cacaoguard.cacaoguard.workers.dev"><strong>Live Portal &#8599;</strong></a> &#183; <a href="docs/CACAOGUARD_OVERVIEW.md">App Overview</a> &#183; <a href="docs/CACAOGUARD_PORTAL.md">Portal Notes</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://spendlore.vercel.app">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-spendlore-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-spendlore-light.svg" />
          <img width="100%" src="assets/preview-spendlore-dark.svg" alt="SpendLore web app sample dashboard preview" />
        </picture>
      </a>
      <h4>03 &#183; SpendLore &#8212; Production Expense Journal</h4>
      <p><strong>Deployed web application.</strong> Tracks daily expenses in Philippine Peso (<code>&#8369;</code>) with visual trends, date-range exports, and per-account database isolation.</p>
      <p><em>Stack:</em> <code>React</code> &#183; <code>TypeScript</code> &#183; <code>Vite</code> &#183; <code>Supabase</code> &#183; <code>Playwright</code><br />
      Includes TOTP 2-step sign-in, PostgreSQL Row-Level Security (RLS), optional AI insights, and GitHub Actions CI.</p>
      <p><a href="https://spendlore.vercel.app"><strong>Open Live App &#8599;</strong></a> &#183; <a href="docs/RESUME.md">Resume Summary</a></p>
    </td>
  </tr>
</table>

> **04 &#183; [SafeFileOrganizer](https://github.com/kevinreylapiz-max/SafeFileOrganizer)** *(Open Source)* &#8212; Safety-first Python CLI that organizes cluttered folders and quarantines duplicates with **dry-run preview** and **full rollback/undo** so files are never deleted accidentally. (`Python` &#183; `unittest`)
> **05 &#183; [contrib-artifacts](https://github.com/kevinreylapiz-max/contrib-artifacts)** *(Open Source &#183; v1.0.0)* &#8212; Zero-SMIL, dual-theme GitHub contribution SVG plugin engine (**21 verified designs**), bounds verifier, `data-reactive` rotator, composite GitHub Action, and [playable Pages Arcade](https://kevinreylapiz-max.github.io/contrib-artifacts/). Powers the live rotating graph below. (`Node.js` &#183; `SVG/CSS` &#183; `GitHub Actions`)

---

## How I Build

AI accelerates planning and implementation, while **explicit specs, deterministic tests, and human review** protect correctness.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/synapse-pipeline-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/synapse-pipeline-light.svg" />
  <img width="100%" src="assets/synapse-pipeline-dark.svg" alt="Five-step deterministic AI engineering workflow" />
</picture>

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

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capabilities-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/capabilities-light.svg" />
  <img width="100%" src="assets/capabilities-dark.svg" alt="Core engineering capability domains" />
</picture>

<br />

| Domain | Stack &amp; Practice |
| :--- | :--- |
| **01 &#183; Applied AI &amp; Vision** | TensorFlow Lite (`YOLOv10n`), Ultralytics, Roboflow, structured multi-AI workflows, deterministic QA suites |
| **02 &#183; Web &amp; Interface Systems** | React, TypeScript, Vite, Astro, Jetpack Compose, design tokens, keyboard focus traps, ARIA accessibility, dark/light SVG systems |
| **03 &#183; Mobile, Data &amp; Ops** | Kotlin, MVVM, Hilt, CameraX, Room, OSMDroid, Node.js, Express, PHP, Supabase, PostgreSQL (RLS), TOTP MFA, Cloudflare Workers, Vercel, Playwright, Vitest, ADB `uiautomator`, GitHub Actions, PowerShell |

---

## Background and Links

| Area | Details |
| :--- | :--- |
| **Field Training / OJT (320 hrs)** | **DJTAL Network and Data Solution** (Tubigon, Bohol) &#8212; fiber-optic, multi-core &amp; UTP cabling, residential/commercial installs, and field troubleshooting ([OJT Notes](docs/OJT_EXPERIENCE.md)) |
| **Leadership &amp; Service** | **Naval ROTC Officer**, BISU Clarin &#8212; Junior Staff Instructor (AY 2026&#8211;2027), Bn N3 &amp; Bn N5; Philippine Navy Reserve Force ([Resume](docs/RESUME.md)) |
| **Engineering Archive** | [Docs Index](docs/INDEX.md) &#183; [Engineering Philosophy](docs/ENGINEERING_PHILOSOPHY.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Sample Checkpoint](evidence/sample-checkpoint.md) &#183; [Sample Smoke Report](evidence/sample-smoke-report.md) |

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

<a href="docs/CONTRIBUTION_GALLERY.md">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/contrib/active-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/contrib/active-light.svg" />
  <img width="100%" src="assets/contrib/active-dark.svg" alt="Live rotating GitHub contribution artifact powered by contrib-artifacts" />
</picture>
</a>
<p align="center"><sub>Powered by <a href="https://github.com/kevinreylapiz-max/contrib-artifacts"><strong>contrib-artifacts</strong></a> (<code>v1.0.0</code>) &#183; <a href="https://github.com/kevinreylapiz-max/contrib-artifacts/blob/main/docs/CATALOG.md">21-Plugin Catalog</a> &#183; <a href="https://kevinreylapiz-max.github.io/contrib-artifacts/">Playable Arcade</a> &#183; <a href="https://github.com/kevinreylapiz-max/contrib-artifacts/discussions">Discussions</a></sub></p>

<p align="center">
  <a href="docs/CONTRIBUTION_GALLERY.md"><strong>Explore all 21 verified contribution graph designs (Foundations &#8594; Flagships) &#8594;</strong></a>
</p>
