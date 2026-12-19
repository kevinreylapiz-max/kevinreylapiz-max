<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/profile-cover-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/profile-cover-light.svg" />
  <img width="100%" src="assets/profile-cover-dark.svg" alt="Kevin Rey Lapiz — Selected Works, Edition 04" />
</picture>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-strip-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/proof-strip-light.svg" />
  <img width="100%" src="assets/proof-strip-dark.svg" alt="Verified engineering highlights" />
</picture>

<p>
  <a href="https://kevinreylapiz.vercel.app"><strong>Live Website &#8599;</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md">Resume</a>
  &nbsp;&#183;&nbsp;
  <a href="https://github.com/kevinreylapiz-max/SafeFileOrganizer">SafeFileOrganizer</a>
  &nbsp;&#183;&nbsp;
  <a href="mailto:kevinreylapiz@gmail.com">Email</a>
  &nbsp;&#183;&nbsp;
  <a href="docs/INDEX.md">All Docs</a>
</p>

<details>
  <summary>
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/btn-dossier-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/btn-dossier-light.svg" />
      <img width="100%" src="assets/btn-dossier-dark.svg" alt="Explore Full Portfolio — click to show projects, process, skills and background" />
    </picture>
  </summary>

<br />

### Quick Navigation

[Projects](#projects) &#183; [How I Build](#how-i-build) &#183; [Skills and Tools](#skills-and-tools) &#183; [Experience and Docs](#experience-and-docs) &#183; [Links and Contact](#links-and-contact)

---

### Projects

<a href="docs/SYNAPSE_OVERVIEW.md">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-synapse-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/preview-synapse-light.svg" />
  <img width="100%" src="assets/preview-synapse-dark.svg" alt="SYNAPSE workstation schematic" />
</picture>
</a>

**01 &#183; SYNAPSE (v3.8) &#8212; Personal AI Coding Workspace** *(Private source)*<br />
A local workspace tool that keeps multiple coding projects separate and checks AI-assisted code with automated tests before anything gets merged.<br />
*Inside:* Isolated Git folders, read-only dashboard (**Command Deck**, **Living Brain**, **Memory**), `Ctrl+K` keyboard navigation, automatic secret filtering, 11-check health audit, and 12-check automated QA suite.<br />
`PowerShell` &#183; `Node.js` &#183; `JSON` &#183; `Accessible UI` &#183; `Headless QA`<br />
[Read Overview](docs/SYNAPSE_OVERVIEW.md) &#183; [See Workflow](AGENTIC_WORKFLOW.md)

<br />

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://cacaoguard.cacaoguard.workers.dev">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-cacaoguard-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-cacaoguard-light.svg" />
          <img width="100%" src="assets/preview-cacaoguard-dark.svg" alt="CacaoGuard phone scanner preview and workflow" />
        </picture>
      </a>
      <h4>02 &#183; CacaoGuard</h4>
      <p><strong>Defended college thesis.</strong> Android app that scans cacao pods using AI right on the phone with <strong>no internet needed</strong>, then saves and maps each scan automatically.</p>
      <p><em>Tech:</em> <code>Kotlin</code> &#183; <code>Compose</code> &#183; <code>TFLite</code> &#183; <code>Room</code> &#183; <code>Astro</code><br />
      Public web portal verified with <strong>23/23</strong> automated checks.</p>
      <p><a href="https://cacaoguard.cacaoguard.workers.dev"><strong>Try Live Portal &#8599;</strong></a> &#183; <a href="docs/CACAOGUARD_PORTAL.md">Portal Notes</a> &#183; <a href="docs/CACAOGUARD_OVERVIEW.md">App Details</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://spendlore.vercel.app">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/preview-spendlore-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="assets/preview-spendlore-light.svg" />
          <img width="100%" src="assets/preview-spendlore-dark.svg" alt="SpendLore sample UI preview" />
        </picture>
      </a>
      <h4>03 &#183; SpendLore</h4>
      <p><strong>Live web app.</strong> Daily expense tracker in Philippine Peso (<code>&#8369;</code>) with simple spending charts, date-filtered exports, and account-level privacy.</p>
      <p><em>Tech:</em> <code>React</code> &#183; <code>TypeScript</code> &#183; <code>Vite</code> &#183; <code>Supabase</code> &#183; <code>Playwright</code><br />
      Includes 2-step sign-in (TOTP MFA), Postgres privacy rules (RLS), optional AI tips, and CI tests.</p>
      <p><a href="https://spendlore.vercel.app"><strong>Open Live App &#8599;</strong></a> &#183; Automated tests on GitHub Actions</p>
    </td>
  </tr>
</table>

> **04 &#183; [SafeFileOrganizer](https://github.com/kevinreylapiz-max/SafeFileOrganizer):** Open-source Python command-line tool that sorts messy folders and moves duplicate files into quarantine &#8212; with **preview mode** and **full undo** so nothing is deleted by mistake. (`Python` &#183; `unittest`)

<p align="right"><sub><a href="#quick-navigation">&#8593; Back to menu</a></sub></p>

---

### How I Build

AI speeds up exploration, while **clear goals, automated checks, and human review** keep the output sharp.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/synapse-pipeline-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/synapse-pipeline-light.svg" />
  <img width="100%" src="assets/synapse-pipeline-dark.svg" alt="Five-step evidence-gated build process" />
</picture>

<details>
  <summary>View technical flowcharts (Mermaid)</summary>

<br />

```mermaid
flowchart LR
    A[01 Define Goal<br/>Scope &amp; Limits] --> B[02 Plan With AI<br/>Explicit Steps]
    B --> C[03 Build Changes<br/>Small Diffs]
    C --> D{04 Check Quality<br/>Tests &middot; CI}
    D -- Fail --> E[Fix &amp; Re-run]
    E --> C
    D -- Pass --> F[05 Ship<br/>Human Review]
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

<p align="right"><sub><a href="#quick-navigation">&#8593; Back to menu</a></sub></p>

---

### Skills and Tools

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capabilities-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/capabilities-light.svg" />
  <img width="100%" src="assets/capabilities-dark.svg" alt="Core craft areas" />
</picture>

<br />

| Area | Stack &amp; Craft |
| :--- | :--- |
| **A &#183; AI &amp; Computer Vision** | TensorFlow Lite (`YOLOv10n`), Ultralytics, Roboflow, structured multi-AI workflows, automated quality checks |
| **B &#183; Interface &amp; Design Systems** | React, TypeScript, Vite, Astro, Jetpack Compose, design tokens, keyboard focus traps, ARIA accessibility, dark/light SVG systems |
| **C &#183; Mobile, Data &amp; Ops** | Kotlin, MVVM, Hilt, CameraX, Room, OSMDroid, Node.js, Express, PHP, Supabase, PostgreSQL (RLS), TOTP MFA, Cloudflare Workers, Vercel, Playwright, Vitest, ADB `uiautomator`, GitHub Actions, PowerShell |

<p align="right"><sub><a href="#quick-navigation">&#8593; Back to menu</a></sub></p>

---

### Experience and Docs

| Track | Highlights |
| :--- | :--- |
| **Field Training / OJT (320 hrs)** | **DJTAL Network and Data Solution** (Tubigon, Bohol) &#8212; fiber-optic, multi-core &amp; UTP cabling, home/office internet installs, and field troubleshooting ([Read OJT Notes](docs/OJT_EXPERIENCE.md)) |
| **Leadership &amp; Service** | **Naval ROTC Officer**, BISU Clarin &#8212; Junior Staff Instructor (AY 2026&#8211;2027), Bn N3 &amp; Bn N5; Philippine Navy Reserve Force ([Read Resume](docs/RESUME.md)) |
| **More Reading** | [Engineering Philosophy](docs/ENGINEERING_PHILOSOPHY.md) &#183; [Agentic Workflow](AGENTIC_WORKFLOW.md) &#183; [Browse All Docs](docs/INDEX.md) |

<p align="right"><sub><a href="#quick-navigation">&#8593; Back to menu</a></sub></p>

</details>

---

### Links and Contact

Built in Clarin, Bohol, Philippines.

<p>
  <a href="mailto:kevinreylapiz@gmail.com"><strong>kevinreylapiz@gmail.com</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app"><strong>kevinreylapiz.vercel.app &#8599;</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="docs/RESUME.md">Resume</a>
  &nbsp;&#183;&nbsp;
  <a href="https://github.com/kevinreylapiz-max">GitHub</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake.svg" />
  <img alt="GitHub contribution activity animation" src="https://raw.githubusercontent.com/kevinreylapiz-max/kevinreylapiz-max/output/github-contribution-grid-snake-dark.svg" width="100%" />
</picture>
