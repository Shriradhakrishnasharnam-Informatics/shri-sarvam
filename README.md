# Shri Sarvam | श्री सर्वम्

**Unified Super-App Shell, Ecosystem Launcher, and Decentralized Media & Microblogging PWA for the Shri Software Suite**

[![Live Application](https://img.shields.io/badge/Live_App-GitHub_Pages-B45309?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/)
[![License: GNU AGPLv3](https://img.shields.io/badge/License-GNU_AGPLv3-D84315?style=for-the-badge)](./LICENSE)
[![Architecture](https://img.shields.io/badge/Architecture-Offline--First_PWA-0F766E?style=for-the-badge)](#architecture-and-privacy)
[![Languages](https://img.shields.io/badge/Localization-हिन्दी_%7C_English_%7C_संस्कृतम्-8C2D19?style=for-the-badge)](#trilingual-localization)

---

## Executive Overview

**Shri Sarvam** is the central gateway, open-source ecosystem launcher, and offline-first Progressive Web App (PWA) uniting all standalone applications of **Shriradhakrishnasharnam Informatics** alongside decentralized **Long-Form Video Sharing**, **Short-Form Vertical Video Feed**, **Microblogging & Public Discourse**, and **Open Community Feeds**.

Built with zero ads, zero trackers, zero algorithmic manipulation, and zero mandatory login walls, Shri Sarvam delivers seamless performance across mobile phones, 12-inch Android tablets, and desktop browsers—in **Light**, **Dark**, and high-contrast **Grayscale** modes.

**Live Application:** [https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/](https://shriradhakrishnasharnam-informatics.github.io/shri-sarvam/)

---

## Integrated Ecosystem Modules

Shri Sarvam connects all **8** independent, open-source **Shri** applications under one unified shell with category filtering, pin-to-favorites, live reachability indicators, native same-tab Keep-Alive launching, and instant global search:

| Module | Repository | Live App | Primary Scope |
| :--- | :--- | :--- | :--- |
| **Shri Panchangam** | [`shri-panchangam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/) | Hindu Panchang, Muhurta guidance, Vrat radar, and 1-tap Sanskrit Sankalpa generation |
| **Shri Radha Krishna Naam Jaap Sadhana** | [`shriradhakrishna-naam-jaap-sadhana`](https://github.com/Shriradhakrishnasharnam-Informatics/shriradhakrishna-naam-jaap-sadhana) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-naam-jaap-sadhana/) | Offline Naam Jaap counter, Mala tracker, sankalpa goals, and serene daily bhakti sadhana |
| **Shri Pratispardha** | [`shri-pratispardha`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-pratispardha) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-pratispardha/) | All-India competitive examinations and Shri Form-Setu |
| **Shri Karyalaya** | [`shri-karyalaya`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-karyalaya) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-karyalaya/) | Offline office suite, universal reader, media utilities, and Lipi-Setu |
| **Shri Vittam** | [`shri-vittam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-vittam) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-vittam/) | Personal finance ledger, portfolios, and A4 family legacy dossier |
| **Shri Aarogyam** | [`shri-aarogyam`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-aarogyam) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-aarogyam/) | Family vitals, medication schedules, diet, and clinical record vault |
| **Shri Anveshaka** | [`shri-anveshaka`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-anveshaka) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-anveshaka/) | Privacy-hardened Android browser and web developer tools companion |
| **Shri Sanganaka** | [`shri-sanganaka`](https://github.com/Shriradhakrishnasharnam-Informatics/shri-sanganaka) | [Launch](https://shriradhakrishnasharnam-informatics.github.io/shri-sanganaka/) | Offline persistent browser PC (WASM) and user-owned cloud PC bridge |

---

## Core Capabilities & Media Modules

* **Unified Ecosystem Command Center:** Visual launcher uniting all 8 Shri applications inside a native same-tab Keep-Alive workspace with category tags, trilingual descriptions, pin-to-favorites, online reachability pings, activity strip, and PWA install prompt.
* **Global Instant Search & Shared Preferences:** Searches instantaneously across all 8 Shri apps, long-form videos, short clips, microblog posts, hashtags, and creator channels. Synchronizes language, Light/Dark/Grayscale theme, font scale, and playback defaults via `localStorage`.
* **Long-Form Video Sharing (`Video Channels`):** Category-filtered discovery grid, creator channel profiles, and a full **Theater Watch View** supporting local video files, direct `.mp4`/`.webm` stream URLs, offline procedural canvas playback demos, clickable **Chapter Timestamps**, playback speed (`0.5x`–`2.0x`), Picture-in-Picture, Theater Mode, `.vtt`/`.srt` subtitles, Watch Later queue, custom playlists, watch history with resume timestamps, likes, and threaded comments.
* **Short-Form Vertical Video Feed (`Short Clips`):** Full-height **9:16 vertical scroll-snap feed** engineered for touch swiping on mobile and centered theater framing with keyboard Up/Down navigation on 12-inch tablets. Includes a clean right-side action rail (like, comment drawer, bookmark, mute/unmute, speed, share card PNG), tap-to-pause/play, subtle scrubber, creator badge, expandable `#hashtag` captions, and seamless looping.
* **Microblogging & Public Discourse (`Microblog`):** Clean chronological and topic-filtered timeline (Latest, Following, Bookmarks, Trending Tags) with zero algorithmic manipulation. Features a rich composer (500-character counter, `#hashtag` auto-linking, client-side canvas image compression, link preview cards, **2–4 option interactive polls**, and drafts), threaded replies, reposts/quote-posts, likes, bookmarks, and **1-tap shareable Post Card PNG** export.
* **Unified Creator Studio & Open Community Feeds:** Single publishing workspace for long-form videos, short vertical clips, and microblog posts alongside a local creator profile manager. Subscribe to public JSON **Community Feeds** (e.g., hosted on GitHub Pages) with local caching, or export your own channel as a portable `shri-feed.json`.
* **Backup & Privacy Vault:** 1-tap export/import of a complete JSON archive (preferences, pins, channels, playlists, bookmarks, posts, and subscribed feeds) with optional **AES-256-GCM encryption** (Web Crypto API), live IndexedDB quota meter, cache reset, and built-in **Demo Mode** with 1-tap cleanup.
* **Tablet & Mobile Ergonomics:** Collapsible left sidebar on 12-inch tablets/desktops and sleek bottom navigation bar on mobile phones. Uses `Noto Serif Devanagari` and `Noto Sans Devanagari` without matra clipping, maintaining sharp legibility in **Grayscale** reading mode.

---

## Trilingual Localization

Every navigation tab, module card, video control, short-clip overlay, microblog composer button, toast, date, weekday, setting, and empty state switches instantaneously via the 1-tap top-bar selector:

* **हिन्दी (Hindi)** — श्री सर्वम्
* **English** — Shri Sarvam
* **संस्कृतम् (Classical Sanskrit)** — श्री सर्वम्

---

## Phased Architectural Roadmap

1. **Phase 1 & 2 — Unified Offline Shell, Local Media Suite & Open Feeds (Current):**
   * Standalone zero-backend PWA with relative-path GitHub Pages compatibility (`./`), versioned Service Worker (`sw.js`), IndexedDB (`SRK_Sarvam_DB`), 8-app native Keep-Alive launcher, Long-Form Video Sharing, Short-Form Vertical Video Feed, Microblogging & Public Discourse, Unified Creator Studio, and portable JSON Community Feeds.
2. **Phase 3 — Opt-In Networked Sync & Federation (`js/backend-adapter.js`):**
   * All data read/write operations are abstracted behind the modular `StorageAndFeedAdapter` class, ready for optional user-owned encrypted cloud sync, remote federation relays, and custom backend providers while preserving 100% offline local ownership.

---

## Architecture and Privacy

* **Zero Ads and Zero Trackers:** No third-party analytics, no advertising SDKs, and no behavioral telemetry.
* **No Mandatory Login Walls:** Full functionality is accessible immediately on first launch.
* **Strict Local Ownership:** All preferences, channels, media metadata, posts, and subscribed feeds remain stored locally on the user's device via **IndexedDB (`SRK_Sarvam_DB`)** and `localStorage`.
* **Installable PWA:** Open the live URL in a modern browser and select **Install App** or **Add to Home Screen** for native-like offline access.

---

## Local Development and Deployment

Shri Sarvam is built as a static, zero-build-step Progressive Web App and can be served locally with any standard HTTP server:

```bash
git clone https://github.com/Shriradhakrishnasharnam-Informatics/shri-sarvam.git
cd shri-sarvam
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser. Deploy directly from the repository root using GitHub Pages (all paths are strictly relative using `./`).

---

## Licensing, Trademarks, and Contributing

* **License:** [GNU Affero General Public License v3.0 (GNU AGPLv3)](./LICENSE) — commercial dual-licensing available.
* **Legal & Trademark Notice:** [`NOTICE.md`](./NOTICE.md) (and [`NOTICE`](./NOTICE)) — includes AGPLv3 Section 7(e) brand & trademark reservation.
* **Contributing:** External contributions are governed by the organization Contributor License Agreement ([`CLA.md`](https://github.com/Shriradhakrishnasharnam-Informatics/.github)).

---

### Attribution

* **English:** A Shriradhakrishnasharnam Informatics Initiative
* **हिन्दी:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स का एक उपक्रम
* **संस्कृतम्:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स इत्यस्य उपक्रमः
* **Source Code (GNU AGPLv3):** [https://github.com/Shriradhakrishnasharnam-Informatics/shri-sarvam](https://github.com/Shriradhakrishnasharnam-Informatics/shri-sarvam)
