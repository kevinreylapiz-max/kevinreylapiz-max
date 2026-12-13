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
