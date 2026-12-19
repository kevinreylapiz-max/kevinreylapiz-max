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
  <strong>CacaoGuard</strong>
  &nbsp;&#183;&nbsp;
  <a href="../AGENTIC_WORKFLOW.md">Workflow</a>
  &nbsp;&#183;&nbsp;
  <a href="https://kevinreylapiz.vercel.app">Live Site &nearr;</a>
</p>

---
<!-- PORTFOLIO-NAV-END -->

# CacaoGuard — Project Overview

## Summary

CacaoGuard is an offline-first Android thesis application prototype for on-device cacao-pod object detection (YOLOv10n) and location-tagged field records. It was developed and defended as an academic thesis project, with continued post-ship maintenance, automated ADB UI smoke testing, and a companion public project portal.

## Capabilities & Stack

- **Capture & on-device inference:** CameraX capture paired with on-device **YOLOv10n (TensorFlow Lite)** object detection across three classes (black pod rot, mirid damage, healthy) with confidence-threshold filtering.
- **Architecture & offline sync:** Built with **MVVM** and **Hilt**, using Room for local persistence with explicit sync states (`pending`, `synced`, `failed`), optional GPS tagging, OSMDroid map layers (pins, clustering, heatmap), and Supabase backend sync.
- **Automated verification:** Tested via a custom **PowerShell + ADB (`uiautomator`)** UI smoke-test suite covering authentication, detection, and navigation flows.
- **Android technologies:** Kotlin · Jetpack Compose · MVVM · Hilt · TensorFlow Lite (YOLOv10n) · CameraX · Room · OSMDroid · Supabase.
- **Project portal:** Astro · TypeScript · Leaflet · Cloudflare Workers · GitHub Actions; presents project context, app screens, field images, privacy-scoped maps, diagrams, results, limitations, and a system-demonstration video (23/23 verification checks passing on the latest recorded portal commit).
## Scope & Boundaries

- **Academic prototype:** Built for thesis exploration and software engineering development rather than validated commercial agricultural diagnostics.
- **Portal:** Public project documentation is available at [cacaoguard.cacaoguard.workers.dev](https://cacaoguard.cacaoguard.workers.dev).
- **Source status:** The Android source repository and portal-specific project cell are private. This public portfolio does not expose their source files.

## Related Links

- [Portfolio](../README.md)
- [Resume](RESUME.md)
- [CacaoGuard project portal notes](CACAOGUARD_PORTAL.md)
- [Conceptual architecture diagram](../assets/diagrams/cacaoguard-architecture.mmd)

<!-- PORTFOLIO-FOOTER-START -->

---

<p align="center">
  <a href="../docs/SYNAPSE_OVERVIEW.md">&larr; SYNAPSE Overview</a>
  &nbsp;&#183;&nbsp;
  <a href="../README.md"><strong>&uarr; Back to Profile</strong></a>
  &nbsp;&#183;&nbsp;
  <a href="../docs/CACAOGUARD_PORTAL.md">CacaoGuard Portal &rarr;</a>
</p>
<!-- PORTFOLIO-FOOTER-END -->
