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
  <strong>Resume</strong>
  &nbsp;&#183;&nbsp;
  <a href="../docs/SYNAPSE_OVERVIEW.md">SYNAPSE</a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/CACAOGUARD_OVERVIEW.md">CacaoGuard</a>
  &nbsp;&#183;&nbsp;
  <a href="../AGENTIC_WORKFLOW.md">Workflow</a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app">Live Site &nearr;</a>
</p>

---
<!-- PORTFOLIO-NAV-END -->

# Kevin Rey Lapiz

**Junior Software Engineer · Android, Full-Stack Web & Applied AI**  
Clarin, Bohol, Philippines · [Email](mailto:kevinreylapiz@gmail.com) · [Portfolio](https://kevinreylapiz.vercel.app) · [GitHub](https://github.com/kevinreylapiz-max)

## Summary

4th-year BS Computer Science student (Expected 2027) building offline-first Android applications, full-stack web software, and deterministic AI-assisted engineering tooling. Experienced in Jetpack Compose, MVVM/Hilt architecture, on-device computer vision, local-to-cloud persistence, automated UI/browser testing, and edge web deployment.

## Projects

### CacaoGuard — Android Thesis Application

- Built and defended an offline-first Android thesis prototype structured with **MVVM** and **Hilt** for on-device **YOLOv10n (TensorFlow Lite)** cacao-pod object detection (3 classes with confidence-threshold filtering) and geotagged field records.
- Implemented CameraX capture, Room local persistence with explicit sync states (`pending`, `synced`, `failed`), optional GPS tagging, OSMDroid map layers (pins, clustering, heatmap), and Supabase backend sync.
- Built an automated **PowerShell + ADB (`uiautomator`)** UI smoke-test suite covering authentication, detection, and navigation flows, plus a separate public project portal (**23/23** verification checks passing).
- **Stack:** Kotlin, Jetpack Compose, MVVM, Hilt, TensorFlow Lite (YOLOv10n), CameraX, Room, OSMDroid, Supabase.
- **Portal:** Astro, TypeScript, Leaflet, Cloudflare Workers, GitHub Actions ([Live portal](https://cacaoguard.cacaoguard.workers.dev)).

### SpendLore — Personal Expense Journal Web Application

- Built and deployed a personal expense tracking web app with Philippine Peso (₱) currency formatting, analytics, date-based reports, searchable history, and deterministic exports.
- Implemented authenticator TOTP MFA, PostgreSQL row-level security, optional bring-your-own-AI analysis, and automated unit, offline, and browser tests.
- **Stack:** React, TypeScript, Vite, Supabase, PostgreSQL, Vitest, Playwright, GitHub Actions ([Live application](https://spendlore.vercel.app)).

### SafeFileOrganizer — Safety-First File Organization Utility

- Built a Python utility that safely classifies files, detects duplicates, and routes items into a review quarantine.
- Designed for safety with dry-run previews and undo support so files are not deleted during normal operation.
- **Stack:** Python Standard Library, `unittest` ([Repository](https://github.com/kevinreylapiz-max/SafeFileOrganizer)).

### SYNAPSE — Human-Directed AI Engineering Harness & Tooling

- Engineered a local workflow harness in **PowerShell and JSON** to direct AI-assisted development using isolated per-project Git repositories (“cells”), a central project registry, and deterministic manifest-driven context assembly with SHA-256 parity checks.
- Built reusable **ADB (`uiautomator`)** UI smoke-testing primitives (hierarchy XML validation, `logcat`, and screenshot capture) alongside prior-art lookup rules, traceable decision logs, and human approval gates.
- Added a **v3.8** read-only Command Center (**Command Deck**, **Living Brain**, **Memory & Governance**) with `Ctrl+K` focus-trapped navigation, ARIA tab wiring, tokenized CSS, `prefers-reduced-motion` support, modular JIT `skills/*.md` checklists, a fail-closed 11-check `doctor` audit, outbound secret redaction, and a 12-check automated Node/headless-browser QA suite.

## Experience

**On-the-Job Trainee (ISP & Field Networking) — DJTAL Network and Data Solution**  
Tubigon, Bohol, Philippines · **320 Hours Completed**

- Traveled across service areas to troubleshoot client connectivity issues and assist with internet installations.
- Set up customer internet connections and premises equipment for new subscribers.
- Worked with fiber-optic, multi-core, and UTP cabling alongside networking and computer systems support.

## Leadership & Military Training

**Naval ROTC Officer — Bohol Island State University, Clarin Campus**  
Department of Naval Science and Tactics · **2023–Present**

- **Junior Staff Instructor (JSI)** (AY 2026–2027), **Battalion N3 — Operations & Training** (AY 2025–2026), and **Battalion N5 — Plans & Programs** (AY 2024–2025).
- Planned, coordinated, and supported unit training programs, operational logistics, and organizational events.
- **Reservist:** Philippine Navy Reserve Force (Military Science 1, 2, and 3 graduate — Cebu Technological University, Carmen).

## Education

**Bachelor of Science in Computer Science (4th Year)**  
Bohol Island State University — Clarin Campus · **2023–Present (Expected Graduation: 2027)**

**Senior High School — Technical-Vocational Track (Computer Systems Servicing)**  
Clarin National School of Fisheries · **2021–2023** · **With Honor**

## Technical Skills

- **Languages:** Kotlin, TypeScript, JavaScript, Python, SQL, PHP
- **Mobile & Web:** Android, Jetpack Compose, MVVM, Hilt, CameraX, React, Vite, Astro, HTML/CSS
- **Backend & Databases:** Supabase, PostgreSQL, Node.js, Express, Room, SQLite, MySQL
- **AI & Computer Vision:** TensorFlow Lite, YOLOv10n, Roboflow, Ultralytics
- **Maps & Hosting:** OSMDroid, Vercel, Cloudflare Workers
- **Testing & DevOps:** ADB / `uiautomator`, Vitest, Playwright, `unittest`, Git, GitHub Actions
- **Systems & Automation:** PowerShell, Linux/Windows workflows

<!-- PORTFOLIO-FOOTER-START -->

---

<p align="center">
  <a href="../docs/INDEX.md">&larr; Docs Index</a>
  &nbsp;&#183;&nbsp;
  <a href="../README.md"><strong>&uarr; Back to Profile</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/SYNAPSE_OVERVIEW.md">SYNAPSE Overview &rarr;</a>
</p>
<!-- PORTFOLIO-FOOTER-END -->
