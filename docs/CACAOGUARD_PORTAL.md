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

# CacaoGuard Project Portal

## Overview

The CacaoGuard Project Portal is the public-facing companion site for the CacaoGuard academic thesis prototype. It is the destination printed in the project brochure and presents the project for readers who have not seen the application or thesis.

**Live portal:** [cacaoguard.cacaoguard.workers.dev](https://cacaoguard.cacaoguard.workers.dev)  
**Implementation:** Astro · Cloudflare Workers  
**Source repository:** The portal source repository is private; this portfolio describes the public-facing work without exposing private project files.

## Portal content and recent work

The portal includes application screens and detection-result examples, field images, application-flow and local-database diagrams, project and research context, a system-demonstration video, and a clear statement of the prototype's scope and limitations. Content is based on project materials; reported research results are presented as thesis results, not as independent product validation.

Recent implementation work includes:

- A branded portal with responsive section navigation that tracks the section in view and accommodates reduced-motion preferences.
- A compressed demonstration video embedded with a poster image and download fallback.
- Optimized image assets for app screens, field photos, diagrams, and branding.
- Build, encoding, leak, regression, and deployed-site smoke checks. The latest recorded portal commit reports **23/23 tests passing** and a verified build.
- Deliberate manual deployment: ordinary pushes verify the site; publishing is a separate workflow action.

## Relationship to the Android application

The portal documents the CacaoGuard Android thesis application, a prototype for cacao-pod image classification and geotagged detection records. The Android application stack is Kotlin, Jetpack Compose, TensorFlow Lite, CameraX, Room, OSMDroid, and Supabase. The portal itself is a separate Astro web application deployed to Cloudflare Workers.

This is an academic prototype, not a commercially validated agricultural diagnostic product. See the [CacaoGuard overview](CACAOGUARD_OVERVIEW.md) for the application scope and boundaries.

## Links

- [Open the live portal](https://cacaoguard.cacaoguard.workers.dev)
- [CacaoGuard application overview](CACAOGUARD_OVERVIEW.md)
- [Portfolio homepage](../README.md)
