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

# CacaoGuard Project Portal

## Overview

The CacaoGuard Project Portal is the public-facing companion site for the CacaoGuard academic thesis prototype. It is the destination printed in the project brochure and presents the project for readers who have not seen the application or thesis.

**Live portal:** [cacaoguard.cacaoguard.workers.dev](https://cacaoguard.cacaoguard.workers.dev)  
**Implementation:** Astro 7 · TypeScript (strict) · Leaflet · Cloudflare Workers Static Assets · GitHub Actions CI/CD  
**Source repository:** The portal source repository is private; this portfolio describes the public-facing work without exposing private project files.

## Portal content and recent work

The portal includes application screens and detection-result examples, field images, privacy-scoped map views, application-flow and local-database diagrams, project and research context, a system-demonstration video, and a clear statement of the prototype's scope and limitations. Content is based on project materials; reported research results are presented as thesis results, not as independent product validation.

Recent implementation work includes:

- **Static architecture & UI:** Branded Astro static site styled with custom CSS design tokens, an i18n JSON content layer, responsive section navigation that tracks the active section, and reduced-motion support.
- **Privacy-scoped mapping:** Interactive **Leaflet** map publishing general-area pins while withholding exact farm coordinates from public builds.
- **Media optimization:** WebP assets across app screens, field photos, and diagrams, plus a 720p transcoded demonstration video (~9.7 MB from a 59.7 MB source) with a poster image and download fallback.
- **Gated CI/CD pipeline (GitHub Actions + Cloudflare Workers):** Every push and PR runs UTF-8 (no-BOM) encoding verification, Astro static build, hard-coded leak checks, and **23/23** regression tests without publishing.
- **Manual production deploy & self-healing QR:** Publishing requires an explicit `workflow_dispatch` trigger via `wrangler`, which reads the live `workers.dev` URL, regenerates the brochure QR code against that address, and runs post-deploy HTTP smoke checks (`200` on `/`, QR asset presence, and custom `404` handling).

## Relationship to the Android application

The portal documents the CacaoGuard Android thesis application, an offline-first **MVVM + Hilt** prototype for on-device **YOLOv10n (TensorFlow Lite)** cacao-pod object detection and geotagged field records. The Android application stack is Kotlin, Jetpack Compose, MVVM, Hilt, TensorFlow Lite (YOLOv10n), CameraX, Room, OSMDroid, and Supabase, backed by an automated PowerShell + ADB (`uiautomator`) UI smoke-test suite. The portal itself is a separate Astro + TypeScript web application deployed to Cloudflare Workers.

This is an academic prototype, not a commercially validated agricultural diagnostic product. See the [CacaoGuard overview](CACAOGUARD_OVERVIEW.md) for the application scope and boundaries.
## Links

- [Open the live portal](https://cacaoguard.cacaoguard.workers.dev)
- [CacaoGuard application overview](CACAOGUARD_OVERVIEW.md)
- [Portfolio homepage](../README.md)

<!-- PORTFOLIO-FOOTER-START -->

---

<p align="center">
  <a href="../docs/CACAOGUARD_OVERVIEW.md">&larr; CacaoGuard Overview</a>
  &nbsp;&#183;&nbsp;
  <a href="../README.md"><strong>&uarr; Back to Profile</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="../AGENTIC_WORKFLOW.md">Agentic Workflow &rarr;</a>
</p>
<!-- PORTFOLIO-FOOTER-END -->
