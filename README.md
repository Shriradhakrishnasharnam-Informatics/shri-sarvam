# Shri Sarvam | श्री सर्वम्

**Unified Launcher and Modular Ecosystem Shell for the Shri Software Suite**

[![Live Application](https://img.shields.io/badge/Live_App-GitHub_Pages-B45309?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E1B4B?style=for-the-badge)](./LICENSE)
[![Architecture](https://img.shields.io/badge/Architecture-Offline--First_PWA-0F766E?style=for-the-badge)](#architecture-and-privacy)
[![Languages](https://img.shields.io/badge/Localization-हिन्दी_%7C_English_%7C_संस्कृतम्-6A1B9A?style=for-the-badge)](#trilingual-localization)

---

## Executive Overview

**Shri Sarvam** is the central gateway and modular super-app shell uniting the standalone applications of **Shriradhakrishnasharnam Informatics** into one cohesive, privacy-respecting workspace. Designed to run smoothly on smartphones, tablets, and desktops without advertisements or mandatory accounts, Shri Sarvam provides unified navigation, shared accessibility preferences, and consolidated local data management across the entire **Shri** ecosystem.

**Live Application:** [https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/](https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/)

---

## Integrated Ecosystem Modules

Shri Sarvam connects the following independent, open-source modules under a single interface:

| Module | Repository | Primary Scope |
| :--- | :--- | :--- |
| **Shri Panchangam** | [`shri-panchangam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam) | Offline Hindu Panchang, Muhurta guidance, Vrat radar, and 1-tap Sanskrit Sankalpa generation |
| **Shri Pratispardha** | [`shri-pratispardha`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-pratispardha) | Offline mock examinations (UPSC, State PSC, IIT-JEE, Assistant Professor) and Shri Form-Setu |
| **Shri Karyalaya** | [`shri-karyalaya`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-karyalaya) | Offline office suite for documents, spreadsheets, presentations, notes, and Devanagari script utilities |
| **Shri Vittam** | [`shri-vittam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-vittam) | Privacy-first personal finance ledger, monthly budgeting, and local export engine |
| **Shri Aarogyam** | [`shri-aarogyam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-aarogyam) | Family health record vault, prescription organization, and medication scheduling |
| **Shri Anveshaka** | [`shri-anveshaka`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-anveshaka) | Privacy-hardened Android web browser architecture built on Mozilla GeckoView |

---

## Core Capabilities

* **Unified Application Hub:** Fast, zero-overhead launcher providing direct access to every standalone Shri PWA with module status indicators and quick search.
* **Shared Preference Engine:** Synchronizes language selection, Light/Dark theme settings, and typography preferences across the shell using `localStorage`.
* **Consolidated Backup and Restore:** Unified JSON export and import workflow designed to help users archive and migrate local workspace configurations cleanly.
* **Tablet and Mobile Ergonomics:** Responsive grid layout optimized for both compact mobile displays and 12-inch Android tablets, maintaining high contrast and full legibility in **Grayscale** reading mode.
* **Devanagari Typography Standard:** Renders crisp Unicode Devanagari using `Noto Serif Devanagari` and `Noto Sans Devanagari` without matra clipping.

---

## Trilingual Localization

Every navigation element, heading, control, and system message switches instantaneously via the top-bar selector:

* **हिन्दी (Hindi)**
* **English**
* **संस्कृतम् (Classical Sanskrit)**

---

## Phased Architectural Roadmap

1. **Phase 1 — Unified Offline Shell (Current):**
   * Standalone Progressive Web App shell with relative-path GitHub Pages compatibility (`./`), versioned Service Worker (`sw.js`), trilingual switcher, and unified launcher for all Shri modules.
2. **Phase 2 — Modular Data Interoperability:**
   * Standardized IndexedDB (`SRK_Sarvam_DB`) schema bridges enabling structured offline handoffs and unified backup bundles across standalone Shri applications.
3. **Phase 3 — Opt-In Networked Services (Planned):**
   * Optional encrypted cloud synchronization, community discussion layers, and compliant digital service integrations built on dedicated backend infrastructure while preserving full offline usability.

---

## Architecture and Privacy

* **Zero Ads and Zero Trackers:** No third-party analytics, no advertising SDKs, and no behavioral telemetry.
* **No Mandatory Login Walls:** Full core functionality is accessible immediately on first launch.
* **Strict Local Ownership:** All preferences and workspace metadata remain stored locally on the user's device via **IndexedDB** and `localStorage`.
* **Installable PWA:** Open the live URL in Chrome, Edge, or Firefox and select **Install App** or **Add to Home Screen** for native-like offline access.

---

## Local Development and Deployment

Shri Sarvam is built as a static, zero-build-step Progressive Web App and can be served locally with any standard HTTP server:

```bash
git clone [https://github.com/Shriradhakrishnasharnam-Informatics/shri-sarvam.git](https://github.com/Shriradhakrishnasharnam-Informatics/shri-sarvam.git)
cd shri-sarvam
python3 -m http.server 8000
