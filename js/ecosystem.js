/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriEcosystem = (() => {
  const APPS = [
    {
      id: 'shri-panchangam',
      glyph: 'प',
      color: '#C2410C',
      category: 'culture',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/',
      name: { en: 'Shri Panchangam', hi: 'श्री पञ्चाङ्गम्', sa: 'श्री पञ्चाङ्गम्' },
      desc: {
        en: 'Hindu Panchang, Muhurta, Vrat Radar & Sanskrit Sankalpa generation — offline-first.',
        hi: 'हिन्दू पञ्चाङ्ग, मुहूर्त, व्रत रडार एवं 1-टैप संस्कृत संकल्प निर्माण।',
        sa: 'हिन्दू-पञ्चाङ्गम्, मुहूर्तः, व्रत-सूचना तथा संस्कृत-सङ्कल्प-निर्माणम्।'
      }
    },
    {
      id: 'shri-pratispardha',
      glyph: 'प्र',
      color: '#1E3A5F',
      category: 'education',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-pratispardha/',
      name: { en: 'Shri Pratispardha', hi: 'श्री प्रतिस्पर्धा', sa: 'श्री प्रतिस्पर्धा' },
      desc: {
        en: 'All-India competitive exams preparation & Shri Form-Setu workspace.',
        hi: 'अखिल भारतीय प्रतियोगी परीक्षाएँ एवं श्री फ़ॉर्म-सेतु कार्यक्षेत्र।',
        sa: 'अखिलभारतीय-प्रतियोगि-परीक्षाः तथा श्री-पत्र-सेतु-कार्यक्षेत्रम्।'
      }
    },
    {
      id: 'shri-karyalaya',
      glyph: 'का',
      color: '#0F6D66',
      category: 'productivity',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-karyalaya/',
      name: { en: 'Shri Karyalaya', hi: 'श्री कार्यालय', sa: 'श्री कार्यालयः' },
      desc: {
        en: 'Offline Office Suite, Universal Reader, Media tools & Lipi-Setu script utilities.',
        hi: 'ऑफ़लाइन कार्यालय सुइट, सार्वभौमिक रीडर, मीडिया एवं लिपि-सेतु उपकरण।',
        sa: 'ऑफ़लाइन-कार्यालय-सङ्ग्रहः, सार्वभौम-वाचकः तथा लिपि-सेतु-उपकरणानि।'
      }
    },
    {
      id: 'shri-vittam',
      glyph: 'वि',
      color: '#8C5A08',
      category: 'finance',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-vittam/',
      name: { en: 'Shri Vittam', hi: 'श्री वित्तम्', sa: 'श्री वित्तम्' },
      desc: {
        en: 'Personal finance ledger, portfolios & printable A4 Family Legacy Dossier.',
        hi: 'व्यक्तिगत वित्त खाता, पोर्टफोलियो एवं A4 पारिवारिक विरासत दस्तावेज़।',
        sa: 'वैयक्तिक-वित्त-लेखा, निधि-विवरणं तथा A4 पारिवारिक-दाय-दस्तावेज़म्।'
      }
    },
    {
      id: 'shri-aarogyam',
      glyph: 'आ',
      color: '#126E4D',
      category: 'health',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-aarogyam/',
      name: { en: 'Shri Aarogyam', hi: 'श्री आरोग्यम्', sa: 'श्री आरोग्यम्' },
      desc: {
        en: 'Family vitals, medication schedules, diet planning & private clinical vault.',
        hi: 'पारिवारिक स्वास्थ्य संकेतक, औषधि समय-सारणी, आहार एवं नैदानिक तिजोरी।',
        sa: 'पारिवारिक-स्वास्थ्य-सूचकाः, औषधि-क्रमः, आहारः तथा नैदानिक-कोशः।'
      }
    },
    {
      id: 'shri-anveshaka',
      glyph: 'अ',
      color: '#7A1F3D',
      category: 'browser',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-anveshaka/',
      name: { en: 'Shri Anveshaka', hi: 'श्री अन्वेषक', sa: 'श्री अन्वेषकः' },
      desc: {
        en: 'Privacy-hardened Android browser & Web DevTools companion.',
        hi: 'गोपनीयता-सशक्त एंड्रॉइड ब्राउज़र एवं वेब डेवलपर उपकरण सहचर।',
        sa: 'गोपनीयता-दृढः एंड्रॉइड-गवेषकः तथा जाल-विकासक-उपकरण-सहचरः।'
      }
    },
    {
      id: 'shri-sanganaka',
      glyph: 'स',
      color: '#3E2E23',
      category: 'computing',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shri-sanganaka/',
      name: { en: 'Shri Sanganaka', hi: 'श्री संगणक', sa: 'श्री सङ्गणकः' },
      desc: {
        en: 'Offline persistent browser PC (WASM) & user-owned Cloud PC bridge.',
        hi: 'ऑफ़लाइन स्थायी ब्राउज़र संगणक (WASM) एवं स्व-स्वामित्व क्लाउड PC सेतु।',
        sa: 'ऑफ़लाइन-स्थायी-गवेषक-सङ्गणकः (WASM) तथा स्वकीय-मेघ-सङ्गणक-सेतुः।'
      }
    },
    {
      id: 'shriradhakrishna-naam-jaap-sadhana',
      glyph: 'जप',
      color: '#B4341C',
      category: 'culture',
      url: 'https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-naam-jaap-sadhana/',
      repoUrl: 'https://github.com/Shriradhakrishnasharnam-Informatics/shriradhakrishna-naam-jaap-sadhana',
      name: {
        en: 'Shri Radha Krishna Naam Jaap Sadhana',
        hi: 'श्री राधा कृष्ण नाम जप साधना',
        sa: 'श्रीराधाकृष्णनामजपसाधना'
      },
      desc: {
        en: 'Offline Naam Jaap counter, Mala tracker, sankalpa goals, and serene daily bhakti sadhana.',
        hi: 'ऑफ़लाइन नाम जप गणक, माला ट्रैकर, संकल्प लक्ष्य एवं शांत दैनिक भक्ति साधना।',
        sa: 'ऑफ़लाइन नामजपगणकम्, माला-अभिलेखः, सङ्कल्पलक्ष्यं च शान्तदैनिकभक्तिसाधनायै।'
      }
    }
  ];

  const CAT_LABELS = {
    all: 'catAll',
    pinned: 'catPinned',
    culture: 'catCulture',
    education: 'catEducation',
    productivity: 'catProductivity',
    finance: 'catFinance',
    health: 'catHealth',
    browser: 'catBrowser',
    computing: 'catComputing'
  };

  let activeCat = 'all';
  const statusMap = {}; // { appId: 'checking' | 'online' | 'offline' }

  async function pingApp(app) {
    statusMap[app.id] = 'checking';
    updateStatusDom(app.id);
    if (!navigator.onLine) {
      statusMap[app.id] = 'offline';
      updateStatusDom(app.id);
      return;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      await fetch(app.url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
      clearTimeout(timer);
      statusMap[app.id] = 'online';
    } catch (_) {
      statusMap[app.id] = 'offline';
    }
    updateStatusDom(app.id);
  }

  function pingAll() {
    APPS.forEach((a) => pingApp(a));
  }

  function updateStatusDom(appId) {
    const t = window.ShriI18n.t;
    const st = statusMap[appId] || (navigator.onLine ? 'online' : 'offline');
    document.querySelectorAll(`[data-ping-app="${appId}"]`).forEach((el) => {
      const dot = el.querySelector('.status-dot');
      const txt = el.querySelector('.status-text');
      if (dot) {
        dot.className = `status-dot ${st}`;
      }
      if (txt) {
        txt.textContent = st === 'checking' ? t('pingChecking') : (st === 'online' ? t('pingReachable') : t('pingOffline'));
      }
    });
  }

  function renderAppCard(app, pinnedIds, runningIds) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const isPinned = pinnedIds.includes(app.id);
    const isRunning = runningIds.includes(app.id);
    const st = statusMap[app.id] || (navigator.onLine ? 'online' : 'offline');
    const stLabel = st === 'checking' ? t('pingChecking') : (st === 'online' ? t('pingReachable') : t('pingOffline'));

    return `<article class="app-card app-card-clickable ${isPinned ? 'pinned' : ''}" data-launch-card="${esc(app.id)}" role="button" tabindex="0" aria-label="${esc(t('openApp'))}: ${esc(pick(app.name))}">
      <div class="app-card-top">
        <span class="app-icon-tile" style="--app-accent:${esc(app.color)}">${esc(app.glyph)}</span>
        <div class="app-card-title-wrap">
          <div class="app-card-title">${esc(pick(app.name))}${isRunning ? `<span class="app-card-running-pill">${esc(t('runningBadge'))}</span>` : ''}</div>
          <div class="app-card-cat">${esc(t(CAT_LABELS[app.category] || 'catAll'))}</div>
        </div>
        <button type="button" class="app-pin-btn ${isPinned ? 'active' : ''}" data-pin-id="${esc(app.id)}" title="${esc(t(isPinned ? 'unpinApp' : 'pinApp'))}" aria-label="${esc(t(isPinned ? 'unpinApp' : 'pinApp'))}">
          ${window.ShriApp.ICONS.pin}
        </button>
      </div>
      <p class="app-card-desc">${esc(pick(app.desc))}</p>
      <div class="app-card-footer">
        <span class="status-dot-label" data-ping-app="${esc(app.id)}">
          <span class="status-dot ${st}"></span>
          <span class="status-text">${esc(stLabel)}</span>
        </span>
        <button type="button" class="btn btn-primary btn-sm launch-module-btn" data-module-id="${esc(app.id)}">
          ${esc(t('openApp'))} ${window.ShriApp.ICONS.arrowRight}
        </button>
      </div>
    </article>`;
  }

  async function render() {
    const panel = document.getElementById('view-home');
    if (!panel) return;
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const pinnedIds = Array.isArray(prefs.pinnedApps) ? prefs.pinnedApps : [];

    const [videos, clips, posts, feeds, history] = await Promise.all([
      window.ShriDB.getAll('videos'),
      window.ShriDB.getAll('clips'),
      window.ShriDB.getAll('posts'),
      window.ShriDB.getAll('feeds'),
      window.ShriDB.getAll('history')
    ]);

    const hasDemo = videos.some((v) => v.isDemo) || posts.some((p) => p.isDemo) || clips.some((c) => c.isDemo);
    const installPrompt = window.ShriApp.getInstallPrompt();

    const filteredApps = APPS.filter((a) => {
      if (activeCat === 'all') return true;
      if (activeCat === 'pinned') return pinnedIds.includes(a.id);
      return a.category === activeCat;
    });

    const pinnedApps = APPS.filter((a) => pinnedIds.includes(a.id));
    const runningIds = window.ShriMiniApps ? window.ShriMiniApps.getRunningIds() : [];

    // Recent activity items (watch history + newest posts)
    const recentItems = [
      ...history.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 3).map((h) => ({
        type: 'video',
        id: h.videoId || h.id,
        title: pick(h.title),
        meta: `${t('resumeFrom')} ${window.ShriApp.formatDuration(h.positionSec || 0)}`
      })),
      ...posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3).map((p) => ({
        type: 'post',
        id: p.id,
        title: pick(p.text).slice(0, 68),
        meta: `${p.channelHandle} · ${window.ShriI18n.formatRelative(p.createdAt)}`
      }))
    ].slice(0, 4);

    panel.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${esc(t('homeTitle'))}</h1>
          <p class="view-subtitle">${esc(t('homeSubtitle'))}</p>
        </div>
        <div class="view-header-actions">
          ${hasDemo ? `<button type="button" class="btn btn-sm" id="ecoManageDemoBtn"><span class="status-dot online"></span>${esc(t('demoBadge'))}</button>` : ''}
          <button type="button" class="btn btn-sm" id="ecoPingAllBtn">${esc(t('pingRefresh'))}</button>
          <button type="button" class="btn btn-primary btn-sm" id="ecoOpenStudioBtn">${esc(t('openStudioQuick'))}</button>
        </div>
      </div>

      ${installPrompt ? `
        <div class="pwa-banner">
          <div class="pwa-banner-info">
            <img src="./favicon.svg" alt="श्री" width="36" height="36">
            <div>
              <strong>${esc(t('installTitle'))}</strong>
              <div class="field-hint">${esc(t('installSubtitle'))}</div>
            </div>
          </div>
          <div class="view-header-actions">
            <button type="button" class="btn btn-ghost btn-sm" id="pwaDismissBtn">${esc(t('dismiss'))}</button>
            <button type="button" class="btn btn-primary btn-sm" id="pwaInstallBtn">${esc(t('installBtn'))}</button>
          </div>
        </div>
      ` : ''}

      <div class="activity-strip">
        <div class="activity-tile">
          <span class="activity-tile-label">${esc(t('statPinned'))}</span>
          <span class="activity-tile-value">${pinnedIds.length}</span>
          <span class="activity-tile-sub">${esc(t('statOfSeven'))}</span>
        </div>
        <div class="activity-tile">
          <span class="activity-tile-label">${esc(t('statVideos'))}</span>
          <span class="activity-tile-value">${videos.length + clips.length}</span>
          <span class="activity-tile-sub">${esc(t('statLocalCatalog'))}</span>
        </div>
        <div class="activity-tile">
          <span class="activity-tile-label">${esc(t('statPosts'))}</span>
          <span class="activity-tile-value">${posts.length}</span>
          <span class="activity-tile-sub">${esc(t('statChronological'))}</span>
        </div>
        <div class="activity-tile">
          <span class="activity-tile-label">${esc(t('statFeeds'))}</span>
          <span class="activity-tile-value">${feeds.length}</span>
          <span class="activity-tile-sub">${esc(t('statDecentralized'))}</span>
        </div>
      </div>

      ${pinnedApps.length ? `
        <div class="section-heading-row">
          <h2>${esc(t('pinnedHeading'))}</h2>
        </div>
        <div class="recent-strip" style="margin-bottom:1.25rem;">
          ${pinnedApps.map((app) => `
            <button type="button" class="recent-item-card launch-module-btn" data-module-id="${esc(app.id)}">
              <span class="app-icon-tile" style="width:40px;height:40px;font-size:1.1rem;--app-accent:${esc(app.color)}">${esc(app.glyph)}</span>
              <span style="min-width:0;flex:1;">
                <strong style="display:block;font-size:var(--fs-sm);color:var(--text-primary);">${esc(pick(app.name))}${runningIds.includes(app.id) ? `<span class="app-card-running-pill">${esc(t('runningBadge'))}</span>` : ''}</strong>
                <span class="field-hint">${esc(t(CAT_LABELS[app.category]))}</span>
              </span>
              ${window.ShriApp.ICONS.arrowRight}
            </button>
          `).join('')}
        </div>
      ` : ''}

      <div class="section-heading-row">
        <h2>${esc(t('allModulesHeading'))}</h2>
      </div>

      <div class="filter-row-scroll" role="tablist" aria-label="Module categories">
        ${Object.keys(CAT_LABELS).map((cat) => `
          <button type="button" class="chip ${activeCat === cat ? 'active' : ''}" data-eco-cat="${cat}">${esc(t(CAT_LABELS[cat]))}</button>
        `).join('')}
      </div>

      <div class="ecosystem-grid">
        ${filteredApps.map((a) => renderAppCard(a, pinnedIds, runningIds)).join('')}
      </div>

      <div class="section-heading-row" style="margin-top:1.75rem;">
        <h2>${esc(t('recentHeading'))}</h2>
      </div>
      ${recentItems.length ? `
        <div class="recent-strip">
          ${recentItems.map((it) => `
            <button type="button" class="recent-item-card" data-recent-type="${esc(it.type)}" data-recent-id="${esc(it.id)}">
              <span class="avatar avatar-sm">${it.type === 'video' ? '▶' : '✎'}</span>
              <span style="min-width:0;flex:1;">
                <strong style="display:block;font-size:var(--fs-sm);color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.title)}</strong>
                <span class="field-hint">${esc(it.meta)}</span>
              </span>
            </button>
          `).join('')}
        </div>
      ` : `<div class="empty-state"><p>${esc(t('recentEmpty'))}</p></div>`}
    `;

    // Bind events
    panel.querySelectorAll('[data-eco-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.ecoCat;
        render();
      });
    });

    panel.querySelectorAll('[data-pin-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.pinId;
        const cur = window.ShriDB.getPrefs().pinnedApps || [];
        const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
        window.ShriDB.savePrefs({ pinnedApps: next });
        render();
      });
    });

    panel.querySelectorAll('.launch-module-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.openModuleInApp(btn.dataset.moduleId);
      });
    });

    panel.querySelectorAll('[data-launch-card]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-pin-id]')) return;
        window.openModuleInApp(card.dataset.launchCard);
      });
      card.addEventListener('keydown', (e) => {
        if (e.target.closest('[data-pin-id]')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.openModuleInApp(card.dataset.launchCard);
        }
      });
    });

    panel.querySelectorAll('[data-recent-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.recentType === 'video') {
          window.ShriApp.navigate('videos', { watchId: btn.dataset.recentId });
        } else {
          window.ShriApp.navigate('microblog');
        }
      });
    });

    const pingBtn = document.getElementById('ecoPingAllBtn');
    if (pingBtn) pingBtn.addEventListener('click', pingAll);

    const studioBtn = document.getElementById('ecoOpenStudioBtn');
    if (studioBtn) studioBtn.addEventListener('click', () => window.ShriApp.navigate('studio'));

    const demoBtn = document.getElementById('ecoManageDemoBtn');
    if (demoBtn) demoBtn.addEventListener('click', () => window.ShriApp.navigate('vault'));

    const installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        await window.ShriApp.triggerInstall();
        render();
      });
    }
    const dismissBtn = document.getElementById('pwaDismissBtn');
    if (dismissBtn) dismissBtn.addEventListener('click', () => window.ShriApp.dismissInstallBanner());

    // Kick off gentle initial ping once per session
    if (Object.keys(statusMap).length === 0) {
      pingAll();
    }
  }

  return { APPS, render, pingAll };
})();
