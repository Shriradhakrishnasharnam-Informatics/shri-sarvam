/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriApp = (() => {
  const ROUTES = ['home', 'videos', 'clips', 'microblog', 'studio', 'vault'];
  const THEMES = ['light', 'dark', 'grayscale'];
  let currentRoute = 'home';
  let deferredInstallPrompt = null;
  let installDismissed = false;

  const ICONS = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    contrast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    repost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    volumeOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volumeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    poll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function avatarHtml(name, src, extraClass = '') {
    if (src) {
      return `<span class="avatar ${extraClass}"><img src="${esc(src)}" alt="${esc(name || '')}"></span>`;
    }
    const letter = (String(name || 'श').trim().charAt(0) || 'श').toUpperCase();
    return `<span class="avatar ${extraClass}">${esc(letter)}</span>`;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function toast(message, type = 'info') {
    const host = document.getElementById('toastContainer');
    if (!host) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 3200);
  }

  function openModal({ title, bodyHtml, footerHtml = '', large = false, onMount = null }) {
    const backdrop = document.getElementById('appModal');
    const dialog = document.getElementById('appModalDialog');
    const titleEl = document.getElementById('appModalTitle');
    const bodyEl = document.getElementById('appModalBody');
    const footerEl = document.getElementById('appModalFooter');

    dialog.classList.toggle('modal-lg', Boolean(large));
    titleEl.textContent = title || '';
    bodyEl.innerHTML = bodyHtml || '';
    footerEl.innerHTML = footerHtml || '';
    backdrop.classList.add('open');
    if (typeof onMount === 'function') onMount(bodyEl, footerEl);
  }

  function closeModal() {
    const backdrop = document.getElementById('appModal');
    if (backdrop) backdrop.classList.remove('open');
  }

  function downloadFile(filename, content, mime = 'application/json') {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /**
   * Renders a crisp 1-tap shareable PNG card on HTML5 Canvas
   * Used by both Microblog Posts and Short Vertical Clips.
   */
  function generateShareCardPng({ author, handle, body, subtitle = '', filename = 'shri-sarvam-card.png' }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    // Warm ivory parchment background with saffron-vermilion top bar
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 1080, 1080);

    const bar = ctx.createLinearGradient(0, 0, 1080, 0);
    bar.addColorStop(0, '#FF8F00');
    bar.addColorStop(0.55, '#D84315');
    bar.addColorStop(1, '#880E4F');
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, 1080, 22);

    // Outer frame
    ctx.strokeStyle = '#D7C8B4';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 66, 984, 948);

    // Badge
    ctx.fillStyle = '#D84315';
    ctx.beginPath();
    ctx.roundRect(96, 118, 76, 76, 18);
    ctx.fill();
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 40px "Noto Serif Devanagari", Georgia, serif';
    ctx.fillStyle = '#FFF8E1';
    ctx.fillText('श्री', 134, 159);

    // Author lines
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 34px "Noto Serif Devanagari", Georgia, serif';
    ctx.fillStyle = '#1B1815';
    ctx.fillText(String(author || 'Shri Sarvam').slice(0, 34), 196, 118);

    ctx.font = '600 24px "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = '#70665B';
    ctx.fillText(String(handle || '@shri_sarvam') + (subtitle ? `  ·  ${subtitle}` : ''), 196, 162);

    // Wrapped Body Text
    ctx.font = '500 36px "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = '#1B1815';
    const maxWidth = 888;
    const words = String(body || '').split(/\s+/);
    const lines = [];
    let currentLine = '';
    for (const word of words) {
      const test = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = test;
      }
      if (lines.length >= 10) break;
    }
    if (currentLine && lines.length < 11) lines.push(currentLine);

    let y = 266;
    lines.forEach((ln) => {
      ctx.fillText(ln, 96, y);
      y += 58;
    });

    // Subtle divider & attribution footer
    ctx.strokeStyle = '#D7C8B4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 896);
    ctx.lineTo(984, 896);
    ctx.stroke();

    ctx.font = '700 24px "Noto Serif Devanagari", Georgia, serif';
    ctx.fillStyle = '#C23B0E';
    ctx.fillText('Shri Sarvam • Shriradhakrishnasharnam Informatics', 96, 922);

    ctx.font = '500 19px "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = '#70665B';
    ctx.fillText('श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स  ·  GNU AGPLv3  ·  Offline-First Open Media', 96, 960);

    canvas.toBlob((blob) => {
      if (!blob) return;
      downloadFile(filename, blob, 'image/png');
      toast(window.ShriI18n.t('mbCardSaved'), 'success');
    }, 'image/png');
  }

  function applyTheme(theme) {
    const valid = THEMES.includes(theme) ? theme : 'light';
    document.documentElement.dataset.theme = valid;
    const iconHost = document.getElementById('themeIconHost');
    if (iconHost) {
      iconHost.innerHTML = valid === 'dark' ? ICONS.moon : (valid === 'grayscale' ? ICONS.contrast : ICONS.sun);
    }
    const badge = document.getElementById('sidebarThemeBadge');
    if (badge) {
      badge.textContent = valid === 'dark' ? 'Dark' : (valid === 'grayscale' ? 'Gray' : 'Light');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = valid === 'dark' ? '#12100E' : (valid === 'grayscale' ? '#000000' : '#D84315');
    }
    if (window.ShriMiniApps) window.ShriMiniApps.broadcastSync();
  }

  function applyFontScale(scale) {
    document.documentElement.dataset.fontScale = scale || 'md';
    if (window.ShriMiniApps) window.ShriMiniApps.broadcastSync();
  }

  function updateNetworkIndicator() {
    const online = navigator.onLine;
    const dot = document.getElementById('sidebarNetDot');
    const txt = document.getElementById('sidebarNetText');
    if (dot) {
      dot.classList.toggle('online', online);
      dot.classList.toggle('offline', !online);
    }
    if (txt) {
      txt.textContent = window.ShriI18n.t(online ? 'onlineStatus' : 'offlineStatus');
    }
  }

  function updateSidebarDate() {
    const el = document.getElementById('sidebarTodayDate');
    if (el) el.textContent = window.ShriI18n.formatDate(Date.now());
  }

  function getInstallPrompt() {
    return installDismissed ? null : deferredInstallPrompt;
  }

  async function triggerInstall() {
    if (!deferredInstallPrompt) return false;
    deferredInstallPrompt.prompt();
    const res = await deferredInstallPrompt.userChoice;
    if (res && res.outcome === 'accepted') {
      deferredInstallPrompt = null;
      return true;
    }
    return false;
  }

  function dismissInstallBanner() {
    installDismissed = true;
    if (currentRoute === 'home' && window.ShriEcosystem) {
      window.ShriEcosystem.render();
    }
  }

  let pushedMiniAppHistory = false;

  function openMiniApp(appId, opts = {}) {
    if (!window.ShriMiniApps) return;
    if (currentRoute === 'clips' && window.ShriClips) window.ShriClips.onLeave();
    if (currentRoute === 'videos' && window.ShriVideos) window.ShriVideos.onLeave();

    const ok = window.ShriMiniApps.show(appId);
    if (!ok) return;

    currentRoute = 'app';
    const nextHash = `#app/${appId}`;
    if (opts.skipHistory) {
      // triggered by popstate / initial hash load
    } else if (opts.replaceHistory || window.location.hash.startsWith('#app/')) {
      history.replaceState({ route: 'app', appId }, '', nextHash);
    } else {
      history.pushState({ route: 'app', appId }, '', nextHash);
      pushedMiniAppHistory = true;
    }

    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === 'home');
    });
  }

  function exitMiniAppViaBack() {
    if (pushedMiniAppHistory && window.location.hash.startsWith('#app/')) {
      pushedMiniAppHistory = false;
      history.back();
      return;
    }
    navigate('home');
  }

  function navigate(route, opts = {}) {
    const target = ROUTES.includes(route) ? route : 'home';
    if (window.ShriMiniApps && window.ShriMiniApps.isActive()) {
      window.ShriMiniApps.hide();
    }
    if (currentRoute === 'clips' && target !== 'clips' && window.ShriClips) {
      window.ShriClips.onLeave();
    }
    if (currentRoute === 'videos' && target !== 'videos' && window.ShriVideos) {
      window.ShriVideos.onLeave();
    }
    currentRoute = target;
    pushedMiniAppHistory = false;
    if (!opts.skipHistory && window.location.hash !== `#${target}`) {
      history.replaceState({ route: target }, '', `#${target}`);
    }

    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `view-${target}`);
    });
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === target);
    });

    if (target === 'home' && window.ShriEcosystem) window.ShriEcosystem.render();
    if (target === 'videos' && window.ShriVideos) window.ShriVideos.render(opts);
    if (target === 'clips' && window.ShriClips) window.ShriClips.render(opts);
    if (target === 'microblog' && window.ShriMicroblog) window.ShriMicroblog.render(opts);
    if (target === 'studio' && window.ShriStudio) window.ShriStudio.render(opts);
    if (target === 'vault' && window.ShriVault) window.ShriVault.render();

    if (target !== 'clips') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function refreshAllLanguage() {
    window.ShriI18n.applyDom();
    updateNetworkIndicator();
    updateSidebarDate();
    if (window.ShriMiniApps) window.ShriMiniApps.broadcastSync();
    if (currentRoute === 'home' && window.ShriEcosystem) window.ShriEcosystem.render();
    if (currentRoute === 'videos' && window.ShriVideos) window.ShriVideos.render();
    if (currentRoute === 'clips' && window.ShriClips) window.ShriClips.render();
    if (currentRoute === 'microblog' && window.ShriMicroblog) window.ShriMicroblog.render();
    if (currentRoute === 'studio' && window.ShriStudio) window.ShriStudio.render();
    if (currentRoute === 'vault' && window.ShriVault) window.ShriVault.render();
  }

  // Global Instant Search across all 7 apps, videos, short clips, microblog posts, hashtags, and channels
  async function runGlobalSearch(rawQuery) {
    const dropdown = document.getElementById('globalSearchResults');
    const clearBtn = document.getElementById('globalSearchClear');
    const q = String(rawQuery || '').trim().toLowerCase();
    clearBtn.hidden = !q;
    if (!q) {
      dropdown.hidden = true;
      dropdown.innerHTML = '';
      return;
    }

    const apps = (window.ShriEcosystem ? window.ShriEcosystem.APPS : []).filter((app) => {
      const hay = `${app.name.en} ${app.name.hi} ${app.name.sa} ${app.desc.en} ${app.desc.hi} ${app.desc.sa} ${app.id}`.toLowerCase();
      return hay.includes(q);
    });

    const [videos, clips, posts, channels] = await Promise.all([
      window.ShriDB.getAll('videos'),
      window.ShriDB.getAll('clips'),
      window.ShriDB.getAll('posts'),
      window.ShriDB.getAll('channels')
    ]);

    const vidHits = videos.filter((v) => {
      const hay = `${v.title?.en || v.title || ''} ${v.title?.hi || ''} ${v.title?.sa || ''} ${v.channelName || ''} ${(v.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 5);

    const clipHits = clips.filter((c) => {
      const hay = `${c.caption?.en || c.caption || ''} ${c.caption?.hi || ''} ${c.caption?.sa || ''} ${c.channelName || ''} ${(c.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 4);

    const postHits = posts.filter((p) => {
      const hay = `${p.text?.en || p.text || ''} ${p.text?.hi || ''} ${p.text?.sa || ''} ${p.channelName || ''} ${p.channelHandle || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 5);

    const chHits = channels.filter((ch) => {
      const hay = `${ch.name || ''} ${ch.handle || ''} ${ch.bio?.en || ch.bio || ''}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 4);

    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    let html = '';

    if (apps.length) {
      html += `<div class="search-group-title">${esc(t('navHome'))}</div>`;
      apps.forEach((a) => {
        html += `<button type="button" class="search-hit" data-hit-type="app" data-app-id="${esc(a.id)}">
          <span class="avatar avatar-sm" style="background:${esc(a.color)}">${esc(a.glyph)}</span>
          <span class="search-hit-body">
            <span class="search-hit-title">${esc(pick(a.name))}</span>
            <span class="search-hit-meta">${esc(pick(a.desc))}</span>
          </span>
        </button>`;
      });
    }

    if (vidHits.length) {
      html += `<div class="search-group-title">${esc(t('navVideos'))}</div>`;
      vidHits.forEach((v) => {
        html += `<button type="button" class="search-hit" data-hit-type="video" data-id="${esc(v.id)}">
          <span class="avatar avatar-sm">${esc(v.symbol || '▶')}</span>
          <span class="search-hit-body">
            <span class="search-hit-title">${esc(pick(v.title))}</span>
            <span class="search-hit-meta">${esc(v.channelName)} · ${esc(v.duration || '')}</span>
          </span>
        </button>`;
      });
    }

    if (clipHits.length) {
      html += `<div class="search-group-title">${esc(t('navClips'))}</div>`;
      clipHits.forEach((c) => {
        html += `<button type="button" class="search-hit" data-hit-type="clip" data-id="${esc(c.id)}">
          <span class="avatar avatar-sm">${esc(c.symbol || '◎')}</span>
          <span class="search-hit-body">
            <span class="search-hit-title">${esc(pick(c.caption).slice(0, 72))}</span>
            <span class="search-hit-meta">${esc(c.channelHandle)}</span>
          </span>
        </button>`;
      });
    }

    if (postHits.length) {
      html += `<div class="search-group-title">${esc(t('navMicroblog'))}</div>`;
      postHits.forEach((p) => {
        html += `<button type="button" class="search-hit" data-hit-type="post" data-id="${esc(p.id)}">
          <span class="avatar avatar-sm">${esc((p.channelName || 'P').charAt(0))}</span>
          <span class="search-hit-body">
            <span class="search-hit-title">${esc(pick(p.text).slice(0, 80))}</span>
            <span class="search-hit-meta">${esc(p.channelHandle)}</span>
          </span>
        </button>`;
      });
    }

    if (chHits.length) {
      html += `<div class="search-group-title">${esc(t('vidTabChannels'))}</div>`;
      chHits.forEach((ch) => {
        html += `<button type="button" class="search-hit" data-hit-type="channel" data-id="${esc(ch.handle)}">
          ${avatarHtml(ch.name, ch.avatar, 'avatar-sm')}
          <span class="search-hit-body">
            <span class="search-hit-title">${esc(ch.name)}</span>
            <span class="search-hit-meta">${esc(ch.handle)}</span>
          </span>
        </button>`;
      });
    }

    if (!html) {
      html = `<div class="search-group-title">${esc(t('searchNoResults'))}</div>`;
    }

    dropdown.innerHTML = html;
    dropdown.hidden = false;

    dropdown.querySelectorAll('.search-hit').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.hitType;
        dropdown.hidden = true;
        if (type === 'app') {
          openMiniApp(btn.dataset.appId);
        } else if (type === 'video') {
          navigate('videos', { watchId: btn.dataset.id });
        } else if (type === 'clip') {
          navigate('clips', { focusClipId: btn.dataset.id });
        } else if (type === 'post') {
          navigate('microblog', { highlightPostId: btn.dataset.id });
        } else if (type === 'channel') {
          navigate('videos', { tab: 'channels', channelHandle: btn.dataset.id });
        }
      });
    });
  }

  function applyHashRoute(skipHistory = true) {
    const raw = window.location.hash.replace(/^#/, '');
    if (raw.startsWith('app/')) {
      const slug = raw.slice(4);
      if (window.ShriEcosystem && window.ShriEcosystem.APPS.some((a) => a.id === slug)) {
        openMiniApp(slug, { skipHistory });
        return;
      }
    }
    navigate(ROUTES.includes(raw) ? raw : 'home', { skipHistory });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    }
  }

  async function init() {
    const prefs = window.ShriDB.getPrefs();
    applyTheme(prefs.theme);
    applyFontScale(prefs.fontScale);

    const sidebar = document.getElementById('appSidebar');
    if (sidebar && prefs.sidebarCollapsed) sidebar.classList.add('collapsed');

    window.ShriI18n.applyDom();
    updateNetworkIndicator();
    updateSidebarDate();

    try {
      await window.ShriDB.open();
      await window.ShriDemo.seedIfNeeded();
    } catch (err) {
      console.warn('ShriDB init note:', err);
    }

    // Bind navigation
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });
    document.getElementById('brandHomeBtn').addEventListener('click', () => navigate('home'));
    document.getElementById('quickStudioBtn').addEventListener('click', () => navigate('studio'));

    // Sidebar toggle
    document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
      const collapsed = sidebar.classList.toggle('collapsed');
      window.ShriDB.savePrefs({ sidebarCollapsed: collapsed });
    });

    // 1-tap Trilingual switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.ShriI18n.setLang(btn.dataset.lang);
        refreshAllLanguage();
      });
    });

    // Light / Dark / Grayscale cycle
    document.getElementById('themeCycleBtn').addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme || 'light';
      const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      applyTheme(next);
      window.ShriDB.savePrefs({ theme: next });
      const labelKey = next === 'dark' ? 'themeDark' : (next === 'grayscale' ? 'themeGray' : 'themeLight');
      toast(window.ShriI18n.t(labelKey));
      if (currentRoute === 'vault' && window.ShriVault) window.ShriVault.render();
    });

    // Global Search
    const searchInput = document.getElementById('globalSearchInput');
    const searchClear = document.getElementById('globalSearchClear');
    const searchDropdown = document.getElementById('globalSearchResults');
    let searchTimer = null;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => runGlobalSearch(searchInput.value), 120);
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      runGlobalSearch('');
      searchInput.focus();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search-wrap')) {
        searchDropdown.hidden = true;
      }
    });

    // Modal dismiss
    document.getElementById('appModalClose').addEventListener('click', closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Online / offline status listeners
    window.addEventListener('online', updateNetworkIndicator);
    window.addEventListener('offline', updateNetworkIndicator);

    // Android hardware/gesture Back & browser history navigation
    window.onpopstate = () => {
      applyHashRoute(true);
    };

    // PWA Install prompt capture
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (currentRoute === 'home' && window.ShriEcosystem) {
        window.ShriEcosystem.render();
      }
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (currentRoute === 'home' && window.ShriEcosystem) {
        window.ShriEcosystem.render();
      }
    });

    // Register SW
    registerServiceWorker();

    // Initial route from hash (supports #app/<slug> deep links)
    applyHashRoute(true);
  }

  document.addEventListener('DOMContentLoaded', init);

  // Explicit global alias for same-tab native embedded module launching
  window.openModuleInApp = (moduleId, opts = {}) => openMiniApp(moduleId, opts);

  return {
    ICONS,
    esc,
    avatarHtml,
    formatDuration,
    toast,
    openModal,
    closeModal,
    downloadFile,
    generateShareCardPng,
    applyTheme,
    applyFontScale,
    getInstallPrompt,
    triggerInstall,
    dismissInstallBanner,
    navigate,
    openMiniApp,
    openModuleInApp: (moduleId, opts = {}) => openMiniApp(moduleId, opts),
    exitMiniAppViaBack,
    refreshAllLanguage,
    getCurrentRoute: () => currentRoute
  };
})();
