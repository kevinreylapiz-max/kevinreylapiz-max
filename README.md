<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/profile-cover-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/profile-cover-light.svg" />
  <img width="100%" src="assets/profile-cover-dark.svg" alt="Kevin Rey Lapiz — Full-Stack, Android and Applied AI Engineer" />
</picture>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-strip-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/proof-strip-light.svg" />
  <img width="100%" src="assets/proof-strip-dark.svg" alt="Verified engineering metrics" />
</picture>

<p>
  <a href="https://kevinreylapiz.vercel.app"><strong>Visit Live Portfolio &#8599;</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md">Resume</a>
  &nbsp;&#183;&nbsp;
  <a href="https://github.com/kevinreylapiz-max/SafeFileOrganizer">SafeFileOrganizer</a>
  &nbsp;&#183;&nbsp;
  <a href="mailto:kevinreylapiz@gmail.com">kevinreylapiz@gmail.com</a>
  &nbsp;&#183;&nbsp;
  <a href="docs/INDEX.md">Docs Index</a>
</p>

<details>
  <summary>
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/btn-dossier-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/btn-dossier-light.svg" />
      <img width="100%" src="assets/btn-dossier-dark.svg" alt="Open Engineering Dossier — click to expand" />
    </picture>
  </summary>

<br />

### 01 &#183; Flagship Engineering Systems

<a href="docs/SYNAPSE_OVERVIEW.md">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-synapse-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/preview-synapse-light.svg" />
  <img width="100%" src="assets/preview-synapse-dark.svg" alt="SYNAPSE v3.8 three-view Command Center schematic" />
</picture>
</a>

**SYNAPSE (v3.8)** &#183; `PowerShell` &#183; `Node.js` &#183; `JSON` &#183; `Tokenized UI` &#183; `Headless Browser QA`<br />
Local human-directed AI engineering harness using isolated per-project Git cells, a read-only three-view Command Center (**Command Deck**, **Living Brain**, **Memory &amp; Governance**), `Ctrl+K` focus-trapped navigation, ARIA tab wiring, lean JIT `skills/*.md` checklists, an 11-check fail-closed `doctor` audit, outbound secret redaction, and a 12-check automated QA suite.<br />
[System Overview](docs/SYNAPSE_OVERVIEW.md) &#183; [Workflow Spec](AGENTIC_WORKFLOW.md) &#183; *Core implementation remains private.*

<br />

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://cacaoguard.cacaoguard.workers.dev">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-cacaoguard-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-cacaoguard-light.svg" />
          <img width="100%" src="assets/preview-cacaoguard-dark.svg" alt="CacaoGuard architecture schematic" />
        </picture>
      </a>
      <h4>CacaoGuard</h4>
      <p>Offline-first <strong>MVVM + Hilt</strong> Android thesis app for on-device <strong>YOLOv10n (TFLite)</strong> cacao-pod detection, Room sync states (<code>pending</code>/<code>synced</code>/<code>failed</code>), OSMDroid maps, ADB UI smoke tests, and a live Astro + Leaflet portal (<strong>23/23</strong> checks).</p>
      <p><code>Kotlin</code> &#183; <code>Compose</code> &#183; <code>TFLite</code> &#183; <code>Room</code> &#183; <code>Astro</code></p>
      <p><a href="https://cacaoguard.cacaoguard.workers.dev"><strong>Live Portal &#8599;</strong></a> &#183; <a href="docs/CACAOGUARD_PORTAL.md">Portal Notes</a> &#183; <a href="docs/CACAOGUARD_OVERVIEW.md">App Spec</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://spendlore.vercel.app">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-spendlore-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-spendlore-light.svg" />
          <img width="100%" src="assets/preview-spendlore-dark.svg" alt="SpendLore UI layout schematic" />
        </picture>
      </a>
      <h4>SpendLore</h4>
      <p>Personal expense journal in Philippine Peso (<code>&#8369;</code>) featuring analytics, date-filtered exports, authenticator <strong>TOTP MFA</strong>, <strong>PostgreSQL RLS</strong>, optional BYO-AI insights, and Vitest + Playwright CI.</p>
      <p><code>React</code> &#183; <code>TypeScript</code> &#183; <code>Vite</code> &#183; <code>Supabase</code> &#183; <code>Playwright</code></p>
      <p><a href="https://spendlore.vercel.app"><strong>Open Live App &#8599;</strong></a> &#183; Automated CI via GitHub Actions</p>
    </td>
  </tr>
</table>

> **Also Open Source:** **[SafeFileOrganizer](https://github.com/kevinreylapiz-max/SafeFileOrganizer)** (`Python` &#183; `Stdlib` &#183; `unittest`) &#8212; safety-first CLI that classifies files and isolates duplicates into a quarantine with dry-run previews and full undo.

---

### 02 &#183; How I Work With AI

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/synapse-pipeline-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/synapse-pipeline-light.svg" />
  <img width="100%" src="assets/synapse-pipeline-dark.svg" alt="Five-step evidence-gated AI engineering pipeline" />
</picture>

<details>
  <summary>View Mermaid workflow &amp; CacaoGuard diagrams</summary>

<br />

```mermaid
flowchart LR
    A[01 Human Spec<br/>Scope &amp; Constraints] --> B[02 Planner AI<br/>Fenced Prompt &amp; Audit]
    B --> C[03 Executor AI<br/>Scoped Branch Diff]
    C --> D{04 Verify Gates<br/>QA &middot; Doctor &middot; CI}
    D -- Fail --> E[Diagnose &amp; Patch]
    E --> C
    D -- Pass --> F[05 Human Ship Gate<br/>Evidence &amp; Merge]
```

```mermaid
flowchart LR
    A[Camera or image input] --> B[Android application]
    B --> C[On-device YOLOv10n TFLite detection]
    C --> D[Location-tagged detections]
    D --> E[Local detection history<br/>Room]
    D --> F[Map views<br/>OSMDroid]
    B -. backend services .-> G[Supabase]
    G -. public showcase .-> H[Astro Portal<br/>Cloudflare Workers]
```

</details>

---

### 03 &#183; Core Capabilities

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capabilities-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/capabilities-light.svg" />
  <img width="100%" src="assets/capabilities-dark.svg" alt="Core engineering capabilities" />
</picture>

<br />

| Domain | Stack &amp; Practices |
| :--- | :--- |
| **Applied AI &amp; Edge CV** | TensorFlow Lite (`YOLOv10n`), Ultralytics, Roboflow, fenced multi-AI workflows, deterministic QA/eval gates |
| **Front-End &amp; UI/UX** | React, TypeScript, Vite, Astro, Jetpack Compose, tokenized CSS, ARIA &amp; keyboard focus-trapping, dark/light SVG systems |
| **Mobile, Backend &amp; Ops** | Kotlin, MVVM, Hilt, CameraX, Room, OSMDroid, Node.js, Express, PHP, Supabase, PostgreSQL (RLS), TOTP MFA, Cloudflare Workers, Vercel, Playwright, Vitest, ADB `uiautomator`, GitHub Actions, PowerShell |

---

### 04 &#183; Experience, Leadership &amp; Docs

| Track | Highlights |
| :--- | :--- |
| **Field ISP OJT (320h)** | DJTAL Network and Data Solution (Tubigon, Bohol) &#8212; fiber-optic, multi-core &amp; UTP cabling, subscriber installs, field troubleshooting ([OJT Notes](docs/OJT_EXPERIENCE.md)) |
| **Leadership &amp; Reserve** | Naval ROTC Officer, BISU Clarin &#8212; Junior Staff Instructor (AY 2026&#8211;2027), Bn N3 &amp; Bn N5; Philippine Navy Reserve Force ([Resume](docs/RESUME.md)) |
| **Evidence &amp; Notes** | [Engineering Philosophy](docs/ENGINEERING_PHILOSOPHY.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Full Documentation Index](docs/INDEX.md) |

</details>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake.svg" />
  <img alt="GitHub contribution grid snake animation" src="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake-dark.svg" width="100%" />
</picture>

<p align="center">
  Open to junior engineering roles across <strong>Full-Stack Web</strong>, <strong>Android</strong>, <strong>UI/UX Front-End</strong>, and <strong>Applied AI</strong>.<br />
  <a href="mailto:kevinreylapiz@gmail.com">kevinreylapiz@gmail.com</a> &#183; <a href="https://kevinreylapiz.vercel.app">kevinreylapiz.vercel.app</a> &#183; <a href="https://github.com/kevinreylapiz-max">github.com/kevinreylapiz-max</a>
</p>
