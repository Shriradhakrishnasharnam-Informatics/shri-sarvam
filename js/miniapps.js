/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriMiniApps = (() => {
  const MAX_CACHED = 4;
  const LOAD_TIMEOUT_MS = 14000;
  const SYNC_STORAGE_KEY = 'shri_sarvam_sync_state';

  const slots = new Map(); // appId -> { id, app, slotEl, iframeEl, loadOverlay, errOverlay, status, lastUsed, timer }
  let activeAppId = null;
  let focusMode = false;
  let switcherOpen = false;
  let overflowOpen = false;
  let initialized = false;

  const ICONS = {
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    chevronDown: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    compress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',
    external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };

  function getApps() {
    return window.ShriEcosystem ? window.ShriEcosystem.APPS : [];
  }

  function findApp(appId) {
    return getApps().find((a) => a.id === appId) || null;
  }

  function ensureStage() {
    const stage = document.getElementById('miniapp-stage');
    if (!stage || initialized) return stage;
    initialized = true;

    stage.innerHTML = `
      <div class="miniapp-topbar" role="toolbar" aria-label="Active Shri mini-app bar">
        <div class="miniapp-bar-left">
          <button type="button" class="miniapp-back-btn" id="maBackBtn">
            ${ICONS.back}
            <span id="maBackLabel"></span>
          </button>

          <div class="miniapp-switcher-wrap">
            <button type="button" class="miniapp-switcher-btn" id="maSwitcherBtn" aria-expanded="false" aria-haspopup="menu">
              <span class="miniapp-active-glyph" id="maActiveGlyph">श</span>
              <span class="miniapp-active-title" id="maActiveTitle"></span>
              <span class="miniapp-running-count" id="maRunningCount" hidden></span>
              ${ICONS.chevronDown}
            </button>
            <div class="miniapp-dropdown" id="maSwitcherMenu" role="menu" hidden></div>
          </div>
        </div>

        <div class="miniapp-bar-right">
          <button type="button" class="miniapp-bar-icon-btn" id="maReloadBtn" aria-label="Reload">
            ${ICONS.reload}
          </button>
          <button type="button" class="miniapp-bar-icon-btn" id="maFocusBtn" aria-pressed="false" aria-label="Focus Mode">
            ${ICONS.expand}
          </button>
          <button type="button" class="miniapp-bar-icon-btn" id="maMoreBtn" aria-expanded="false" aria-haspopup="menu" aria-label="More options">
            ${ICONS.more}
          </button>
          <div class="miniapp-dropdown right" id="maOverflowMenu" role="menu" hidden></div>
        </div>
      </div>

      <div class="miniapp-frames-host" id="maFramesHost"></div>
      <button type="button" class="miniapp-focus-peek" id="maFocusPeekBtn"></button>
    `;

    document.getElementById('maBackBtn').addEventListener('click', () => {
      closeMenus();
      if (window.ShriApp) window.ShriApp.exitMiniAppViaBack();
    });

    document.getElementById('maSwitcherBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      overflowOpen = false;
      switcherOpen = !switcherOpen;
      renderMenus();
    });

    document.getElementById('maMoreBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      switcherOpen = false;
      overflowOpen = !overflowOpen;
      renderMenus();
    });

    document.getElementById('maReloadBtn').addEventListener('click', () => {
      closeMenus();
      if (activeAppId) reload(activeAppId);
    });

    document.getElementById('maFocusBtn').addEventListener('click', () => {
      closeMenus();
      setFocusMode(!focusMode);
    });

    document.getElementById('maFocusPeekBtn').addEventListener('click', () => {
      setFocusMode(false);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.miniapp-switcher-wrap') && !e.target.closest('.miniapp-bar-right')) {
        closeMenus();
      }
    });

    return stage;
  }

  function closeMenus() {
    switcherOpen = false;
    overflowOpen = false;
    const sw = document.getElementById('maSwitcherMenu');
    const ov = document.getElementById('maOverflowMenu');
    const swBtn = document.getElementById('maSwitcherBtn');
    const ovBtn = document.getElementById('maMoreBtn');
    if (sw) sw.hidden = true;
    if (ov) ov.hidden = true;
    if (swBtn) swBtn.setAttribute('aria-expanded', 'false');
    if (ovBtn) ovBtn.setAttribute('aria-expanded', 'false');
  }

  function setFocusMode(enabled) {
    focusMode = Boolean(enabled);
    document.body.classList.toggle('miniapp-focus-mode', focusMode);
    updateBarLabels();
  }

  function updateBarLabels() {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const app = activeAppId ? findApp(activeAppId) : null;

    const backLbl = document.getElementById('maBackLabel');
    if (backLbl) backLbl.textContent = t('backToHome');

    const glyph = document.getElementById('maActiveGlyph');
    const title = document.getElementById('maActiveTitle');
    const count = document.getElementById('maRunningCount');
    if (app && glyph && title) {
      glyph.textContent = app.glyph;
      glyph.style.background = app.color;
      title.textContent = pick(app.name);
    }
    if (count) {
      count.hidden = slots.size <= 1;
      count.textContent = String(slots.size);
    }

    const swBtn = document.getElementById('maSwitcherBtn');
    if (swBtn) swBtn.title = t('appSwitcher');

    const relBtn = document.getElementById('maReloadBtn');
    if (relBtn) {
      relBtn.title = t('reloadApp');
      relBtn.setAttribute('aria-label', t('reloadApp'));
    }

    const focBtn = document.getElementById('maFocusBtn');
    if (focBtn) {
      const label = t(focusMode ? 'exitFocusMode' : 'focusMode');
      focBtn.title = label;
      focBtn.setAttribute('aria-label', label);
      focBtn.setAttribute('aria-pressed', focusMode ? 'true' : 'false');
      focBtn.classList.toggle('active', focusMode);
      focBtn.innerHTML = focusMode ? ICONS.compress : ICONS.expand;
    }

    const moreBtn = document.getElementById('maMoreBtn');
    if (moreBtn) {
      moreBtn.title = t('moreOptions');
      moreBtn.setAttribute('aria-label', t('moreOptions'));
    }

    const peekBtn = document.getElementById('maFocusPeekBtn');
    if (peekBtn) {
      peekBtn.textContent = `${t('showNav')} ▴`;
    }

    // Refresh overlay copy in active language
    slots.forEach((slot) => {
      updateSlotOverlays(slot);
    });

    if (switcherOpen || overflowOpen) renderMenus();
  }

  function renderMenus() {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const sw = document.getElementById('maSwitcherMenu');
    const ov = document.getElementById('maOverflowMenu');
    const swBtn = document.getElementById('maSwitcherBtn');
    const ovBtn = document.getElementById('maMoreBtn');
    if (!sw || !ov) return;

    sw.hidden = !switcherOpen;
    ov.hidden = !overflowOpen;
    if (swBtn) swBtn.setAttribute('aria-expanded', switcherOpen ? 'true' : 'false');
    if (ovBtn) ovBtn.setAttribute('aria-expanded', overflowOpen ? 'true' : 'false');

    if (switcherOpen) {
      const runningIds = [...slots.keys()];
      const runningHtml = runningIds.map((id) => {
        const a = findApp(id);
        if (!a) return '';
        return `
          <div class="miniapp-dd-row">
            <button type="button" class="miniapp-dd-item ${id === activeAppId ? 'active' : ''}" data-ma-jump="${esc(id)}">
              <span class="miniapp-active-glyph" style="background:${esc(a.color)}">${esc(a.glyph)}</span>
              <span class="miniapp-dd-item-name">${esc(pick(a.name))}</span>
              ${id === activeAppId ? '<span class="status-dot online"></span>' : ''}
            </button>
            <button type="button" class="miniapp-dd-close" data-ma-close="${esc(id)}" title="${esc(t('closeMiniApp'))}" aria-label="${esc(t('closeMiniApp'))}">×</button>
          </div>`;
      }).join('');

      const otherApps = getApps().filter((a) => !slots.has(a.id));
      const allHtml = otherApps.map((a) => `
        <button type="button" class="miniapp-dd-item" data-ma-jump="${esc(a.id)}">
          <span class="miniapp-active-glyph" style="background:${esc(a.color)}">${esc(a.glyph)}</span>
          <span class="miniapp-dd-item-name">${esc(pick(a.name))}</span>
        </button>
      `).join('');

      sw.innerHTML = `
        <div class="miniapp-dd-label">${esc(t('runningApps'))} (${slots.size}/${MAX_CACHED})</div>
        ${runningHtml || `<div class="field-hint" style="padding:0.35rem 0.6rem;">${esc(t('noRunningApps'))}</div>`}
        ${otherApps.length ? `<hr class="divider" style="margin:0.45rem 0;"><div class="miniapp-dd-label">${esc(t('allApps'))}</div>${allHtml}` : ''}
        <div class="field-hint" style="padding:0.45rem 0.6rem 0.2rem;">${esc(t('keepAliveHint'))}</div>
      `;

      sw.querySelectorAll('[data-ma-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeMenus();
          window.ShriApp.openMiniApp(btn.dataset.maJump);
        });
      });

      sw.querySelectorAll('[data-ma-close]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeApp(btn.dataset.maClose);
        });
      });
    }

    if (overflowOpen) {
      const app = activeAppId ? findApp(activeAppId) : null;
      const curLang = window.ShriI18n.getLang();
      const curTheme = document.documentElement.dataset.theme || 'light';
      const themeLabel = curTheme === 'dark' ? t('themeDark') : (curTheme === 'grayscale' ? t('themeGray') : t('themeLight'));
      ov.innerHTML = `
        <button type="button" class="miniapp-dd-item" id="maOvReload">${ICONS.reload} <span class="miniapp-dd-item-name">${esc(t('reloadApp'))}</span></button>
        <button type="button" class="miniapp-dd-item" id="maOvFocus">${focusMode ? ICONS.compress : ICONS.expand} <span class="miniapp-dd-item-name">${esc(t(focusMode ? 'exitFocusMode' : 'focusMode'))}</span></button>
        <button type="button" class="miniapp-dd-item" id="maOvTheme">${window.ShriApp.ICONS.contrast} <span class="miniapp-dd-item-name">${esc(themeLabel)}</span></button>
        <div style="display:flex;gap:4px;padding:0.35rem 0.45rem;">
          <button type="button" class="lang-btn ${curLang === 'hi' ? 'active' : ''}" style="flex:1;border:1px solid var(--border-subtle);" data-ma-lang="hi">हिन्दी</button>
          <button type="button" class="lang-btn ${curLang === 'en' ? 'active' : ''}" style="flex:1;border:1px solid var(--border-subtle);" data-ma-lang="en">EN</button>
          <button type="button" class="lang-btn ${curLang === 'sa' ? 'active' : ''}" style="flex:1;border:1px solid var(--border-subtle);" data-ma-lang="sa">संस्कृतम्</button>
        </div>
        ${app ? `<a class="miniapp-dd-item" href="${esc(app.url)}" target="_blank" rel="noopener noreferrer" id="maOvStandalone">${ICONS.external} <span class="miniapp-dd-item-name">${esc(t('openStandalone'))}</span></a>` : ''}
        ${app ? `<hr class="divider" style="margin:0.35rem 0;"><button type="button" class="miniapp-dd-item" id="maOvClose" style="color:var(--status-err);">× <span class="miniapp-dd-item-name">${esc(t('closeMiniApp'))}</span></button>` : ''}
      `;
      const rBtn = ov.querySelector('#maOvReload');
      if (rBtn) rBtn.addEventListener('click', () => { closeMenus(); if (activeAppId) reload(activeAppId); });
      const fBtn = ov.querySelector('#maOvFocus');
      if (fBtn) fBtn.addEventListener('click', () => { closeMenus(); setFocusMode(!focusMode); });
      const tBtn = ov.querySelector('#maOvTheme');
      if (tBtn) tBtn.addEventListener('click', () => {
        const themes = ['light', 'dark', 'grayscale'];
        const next = themes[(themes.indexOf(curTheme) + 1) % themes.length];
        window.ShriApp.applyTheme(next);
        window.ShriDB.savePrefs({ theme: next });
        renderMenus();
      });
      ov.querySelectorAll('[data-ma-lang]').forEach((lb) => {
        lb.addEventListener('click', () => {
          window.ShriI18n.setLang(lb.dataset.maLang);
          window.ShriApp.refreshAllLanguage();
          renderMenus();
        });
      });
      const sBtn = ov.querySelector('#maOvStandalone');
      if (sBtn) sBtn.addEventListener('click', () => closeMenus());
      const cBtn = ov.querySelector('#maOvClose');
      if (cBtn) cBtn.addEventListener('click', () => { closeMenus(); if (activeAppId) closeApp(activeAppId); });
    }
  }

  function updateSlotOverlays(slot) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const app = slot.app;

    slot.loadOverlay.hidden = slot.status !== 'loading';
    slot.errOverlay.hidden = slot.status !== 'error';

    if (slot.status === 'loading') {
      slot.loadOverlay.innerHTML = `
        <span class="miniapp-active-glyph" style="width:52px;height:52px;font-size:1.45rem;border-radius:14px;background:${esc(app.color)}">${esc(app.glyph)}</span>
        <div class="miniapp-spinner" aria-hidden="true"></div>
        <strong style="font-family:var(--font-serif);font-size:var(--fs-md);">${esc(pick(app.name))}</strong>
        <p class="field-hint" style="max-width:340px;">${esc(t('loadingApp'))}</p>
        <div class="miniapp-skeleton-bars" aria-hidden="true">
          <div class="miniapp-skeleton-bar" style="width:100%;"></div>
          <div class="miniapp-skeleton-bar" style="width:82%;"></div>
          <div class="miniapp-skeleton-bar" style="width:66%;"></div>
        </div>
        <span class="field-hint">${esc(t('loadingAppSub'))}</span>
      `;
    }

    if (slot.status === 'error') {
      slot.errOverlay.innerHTML = `
        <div class="miniapp-fallback-card">
          <span class="miniapp-active-glyph" style="width:54px;height:54px;font-size:1.5rem;border-radius:14px;background:${esc(app.color)}">${esc(app.glyph)}</span>
          <h2>${esc(t('appOfflineTitle'))}</h2>
          <p class="field-hint" style="font-size:var(--fs-sm);line-height:1.6;">${esc(t('appOfflineDesc'))}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;justify-content:center;margin-top:0.35rem;">
            <button type="button" class="btn btn-primary btn-sm" data-slot-retry="${esc(app.id)}">${esc(t('retryApp'))}</button>
            <button type="button" class="btn btn-sm" data-slot-home="1">${esc(t('backToHome'))}</button>
            <a class="btn btn-sm" href="${esc(app.url)}" target="_blank" rel="noopener noreferrer">${esc(t('openStandalone'))} ${ICONS.external}</a>
          </div>
        </div>
      `;
      const retry = slot.errOverlay.querySelector('[data-slot-retry]');
      if (retry) retry.addEventListener('click', () => reload(app.id));
      const home = slot.errOverlay.querySelector('[data-slot-home]');
      if (home) home.addEventListener('click', () => window.ShriApp.exitMiniAppViaBack());
    }
  }

  function evictIfNeeded() {
    if (slots.size < MAX_CACHED) return;
    let oldestId = null;
    let oldestTime = Infinity;
    slots.forEach((slot, id) => {
      if (id !== activeAppId && slot.lastUsed < oldestTime) {
        oldestTime = slot.lastUsed;
        oldestId = id;
      }
    });
    if (oldestId) destroySlot(oldestId);
  }

  function destroySlot(appId) {
    const slot = slots.get(appId);
    if (!slot) return;
    clearTimeout(slot.timer);
    slot.slotEl.remove();
    slots.delete(appId);
  }

  function createOrActivateSlot(app) {
    const host = document.getElementById('maFramesHost');
    if (!host) return null;

    if (slots.has(app.id)) {
      const existing = slots.get(app.id);
      existing.lastUsed = Date.now();
      return existing;
    }

    evictIfNeeded();

    const slotEl = document.createElement('div');
    slotEl.className = 'miniapp-slot';
    slotEl.dataset.miniappId = app.id;

    const loadOverlay = document.createElement('div');
    loadOverlay.className = 'miniapp-overlay';

    const errOverlay = document.createElement('div');
    errOverlay.className = 'miniapp-overlay';
    errOverlay.hidden = true;

    const iframeEl = document.createElement('iframe');
    iframeEl.className = 'miniapp-iframe';
    iframeEl.title = window.ShriI18n.pick(app.name);
    iframeEl.setAttribute('loading', 'eager');
    iframeEl.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen; camera; microphone; geolocation');
    iframeEl.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');

    slotEl.appendChild(iframeEl);
    slotEl.appendChild(loadOverlay);
    slotEl.appendChild(errOverlay);
    host.appendChild(slotEl);

    const slot = {
      id: app.id,
      app,
      slotEl,
      iframeEl,
      loadOverlay,
      errOverlay,
      status: 'loading',
      lastUsed: Date.now(),
      timer: null
    };
    slots.set(app.id, slot);

    iframeEl.addEventListener('load', () => {
      // Ignore initial empty about:blank load if any
      if (!iframeEl.getAttribute('src')) return;
      clearTimeout(slot.timer);
      slot.status = 'loaded';
      updateSlotOverlays(slot);
      sendSyncToSlot(slot);
    });

    iframeEl.addEventListener('error', () => {
      clearTimeout(slot.timer);
      slot.status = 'error';
      updateSlotOverlays(slot);
    });

    startLoadingSlot(slot);
    return slot;
  }

  function startLoadingSlot(slot) {
    clearTimeout(slot.timer);
    if (!navigator.onLine) {
      slot.status = 'error';
      slot.iframeEl.removeAttribute('src');
      updateSlotOverlays(slot);
      return;
    }
    slot.status = 'loading';
    updateSlotOverlays(slot);
    slot.iframeEl.src = slot.app.url;
    slot.timer = setTimeout(() => {
      if (slot.status === 'loading') {
        slot.status = 'error';
        updateSlotOverlays(slot);
      }
    }, LOAD_TIMEOUT_MS);
  }

  function show(appId) {
    const app = findApp(appId);
    if (!app) return false;

    ensureStage();
    activeAppId = app.id;
    document.body.classList.add('miniapp-active');

    const slot = createOrActivateSlot(app);
    slots.forEach((s, id) => {
      s.slotEl.classList.toggle('active', id === app.id);
    });

    if (slot && slot.status === 'loaded') {
      sendSyncToSlot(slot);
    }

    updateBarLabels();
    return true;
  }

  function hide() {
    activeAppId = null;
    closeMenus();
    document.body.classList.remove('miniapp-active');
    document.body.classList.remove('miniapp-focus-mode');
    focusMode = false;
    slots.forEach((s) => s.slotEl.classList.remove('active'));
  }

  function reload(appId) {
    const slot = slots.get(appId);
    if (!slot) return;
    startLoadingSlot(slot);
  }

  function closeApp(appId) {
    const wasActive = activeAppId === appId;
    destroySlot(appId);
    if (wasActive) {
      const remaining = [...slots.keys()];
      if (remaining.length > 0) {
        window.ShriApp.openMiniApp(remaining[remaining.length - 1], { replaceHistory: true });
      } else {
        window.ShriApp.exitMiniAppViaBack();
      }
    } else {
      updateBarLabels();
      renderMenus();
    }
  }

  function getCurrentSyncState() {
    return {
      source: 'shri-sarvam',
      type: 'SHRI_SYNC',
      lang: window.ShriI18n.getLang(),
      theme: document.documentElement.dataset.theme || 'light',
      fontScale: document.documentElement.dataset.fontScale || 'md',
      ts: Date.now()
    };
  }

  function sendSyncToSlot(slot) {
    const payload = getCurrentSyncState();
    try {
      const targetOrigin = new URL(slot.app.url).origin;
      slot.iframeEl.contentWindow?.postMessage(payload, targetOrigin);
    } catch (_) {
      try { slot.iframeEl.contentWindow?.postMessage(payload, '*'); } catch (_) {}
    }
  }

  /**
   * Broadcasts language & theme changes from Shri Sarvam to all open
   * same-origin mini-apps via postMessage AND localStorage storage event.
   */
  function broadcastSync() {
    const payload = getCurrentSyncState();
    try {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
    slots.forEach((slot) => sendSyncToSlot(slot));
    updateBarLabels();
  }

  function getRunningIds() {
    return [...slots.keys()];
  }

  function isActive() {
    return Boolean(activeAppId && document.body.classList.contains('miniapp-active'));
  }

  return {
    MAX_CACHED,
    show,
    hide,
    reload,
    closeApp,
    broadcastSync,
    getRunningIds,
    isActive,
    getActiveId: () => activeAppId
  };
})();
