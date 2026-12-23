/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriVault = (() => {
  // Web Crypto API AES-256-GCM encryption & decryption helpers
  async function deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function toB64(bytes) {
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromB64(str) {
    const bin = atob(str);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function encryptJson(obj, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const plain = new TextEncoder().encode(JSON.stringify(obj));
    const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
    return {
      schema: 'shri-sarvam-encrypted-archive/v1',
      algorithm: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256-120000',
      salt: toB64(salt),
      iv: toB64(iv),
      ciphertext: toB64(new Uint8Array(cipherBuf))
    };
  }

  async function decryptJson(envelope, passphrase) {
    const salt = fromB64(envelope.salt);
    const iv = fromB64(envelope.iv);
    const cipher = fromB64(envelope.ciphertext);
    const key = await deriveKey(passphrase, salt);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  async function render() {
    const panel = document.getElementById('view-vault');
    if (!panel) return;
    const t = window.ShriI18n.t;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const est = await window.ShriDB.estimateStorage();
    const usedStr = window.ShriDB.formatBytes(est.usage);
    const quotaStr = est.quota ? window.ShriDB.formatBytes(est.quota) : '—';
    const pct = est.quota ? Math.min(100, Math.max(1, (est.usage / est.quota) * 100)) : 2;
    const privacyPoints = Array.isArray(t('privacyPoints')) ? t('privacyPoints') : [];

    panel.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${esc(t('vaultTitle'))}</h1>
          <p class="view-subtitle">${esc(t('vaultSubtitle'))}</p>
        </div>
      </div>

      <div class="two-col-grid">
        <!-- Display & Reading Preferences -->
        <div class="vault-card">
          <h2>${esc(t('prefTitle'))}</h2>
          <div class="setting-row">
            <strong>${esc(t('prefTheme'))}</strong>
            <select class="select" id="vaultThemeSel" style="width:auto;">
              <option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>${esc(t('themeLight'))}</option>
              <option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>${esc(t('themeDark'))}</option>
              <option value="grayscale" ${prefs.theme === 'grayscale' ? 'selected' : ''}>${esc(t('themeGray'))}</option>
            </select>
          </div>
          <div class="setting-row">
            <strong>${esc(t('prefFontScale'))}</strong>
            <select class="select" id="vaultFontSel" style="width:auto;">
              <option value="sm" ${prefs.fontScale === 'sm' ? 'selected' : ''}>${esc(t('fontSm'))}</option>
              <option value="md" ${prefs.fontScale === 'md' ? 'selected' : ''}>${esc(t('fontMd'))}</option>
              <option value="lg" ${prefs.fontScale === 'lg' ? 'selected' : ''}>${esc(t('fontLg'))}</option>
              <option value="xl" ${prefs.fontScale === 'xl' ? 'selected' : ''}>${esc(t('fontXl'))}</option>
            </select>
          </div>
          <div class="setting-row">
            <strong>${esc(t('prefDefaultSpeed'))}</strong>
            <select class="select" id="vaultSpeedSel" style="width:auto;">
              ${[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((s) => `<option value="${s}" ${(prefs.defaultSpeed || 1) === s ? 'selected' : ''}>${s}x</option>`).join('')}
            </select>
          </div>
          <div class="setting-row">
            <strong>${esc(t('prefAutoplayClips'))}</strong>
            <label class="toggle-switch">
              <input type="checkbox" id="vaultLoopToggle" ${prefs.autoLoopClips !== false ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>

        <!-- Storage Quota & Privacy -->
        <div class="vault-card">
          <h2>${esc(t('quotaTitle'))}</h2>
          <div class="quota-meter" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100">
            <div class="quota-meter-fill" style="width:${pct}%"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm);">
            <span><strong>${esc(t('quotaUsed'))}:</strong> ${esc(usedStr)}</span>
            <span><strong>${esc(t('quotaTotal'))}:</strong> ${esc(quotaStr)}</span>
          </div>
          <button type="button" class="btn btn-sm" id="vaultRefreshQuota" style="align-self:flex-start;">${esc(t('quotaRefresh'))}</button>

          <hr class="divider" style="margin:0.35rem 0;">
          <h3>${esc(t('privacyTitle'))}</h3>
          <ul style="margin:0;padding-left:1.2rem;font-size:var(--fs-sm);color:var(--text-secondary);display:flex;flex-direction:column;gap:0.32rem;">
            ${privacyPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}
          </ul>
        </div>

        <!-- Export & Import Full Backup Archive -->
        <div class="vault-card">
          <h2>${esc(t('backupExportTitle'))}</h2>
          <p class="field-hint">${esc(t('backupExportDesc'))}</p>
          <div class="field">
            <label class="field-label" for="vaultExportPass">${esc(t('backupPassphrase'))}</label>
            <input class="input" id="vaultExportPass" type="password" autocomplete="new-password" placeholder="••••••••">
            <span class="field-hint">${esc(t('backupPassphraseHint'))}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-primary btn-sm" id="vaultExportBtn">${esc(t('backupExportBtn'))}</button>
          </div>

          <hr class="divider" style="margin:0.35rem 0;">
          <h3>${esc(t('backupImportTitle'))}</h3>
          <div class="field">
            <label class="field-label" for="vaultImportPass">${esc(t('backupImportPass'))}</label>
            <input class="input" id="vaultImportPass" type="password" autocomplete="current-password" placeholder="••••••••">
          </div>
          <label class="btn btn-sm" style="cursor:pointer;align-self:flex-start;">
            ${esc(t('backupImportBtn'))}
            <input type="file" id="vaultImportFile" accept=".json,application/json" hidden>
          </label>
        </div>

        <!-- Demo Mode & Cache Reset -->
        <div class="vault-card">
          <h2>${esc(t('demoTitle'))}</h2>
          <p class="field-hint">${esc(t('demoDesc'))}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-sm btn-primary" id="vaultLoadDemoBtn">${esc(t('demoRestoreBtn'))}</button>
            <button type="button" class="btn btn-sm" id="vaultClearDemoBtn">${esc(t('demoClearBtn'))}</button>
          </div>

          <hr class="divider" style="margin:0.35rem 0;">
          <h3>${esc(t('resetTitle'))}</h3>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-sm" id="vaultClearCacheBtn">${esc(t('clearCacheBtn'))}</button>
            <button type="button" class="btn btn-sm btn-danger" id="vaultResetAllBtn">${esc(t('resetAllBtn'))}</button>
          </div>
        </div>
      </div>
    `;

    // Preferences bindings
    document.getElementById('vaultThemeSel').addEventListener('change', (e) => {
      window.ShriApp.applyTheme(e.target.value);
      window.ShriDB.savePrefs({ theme: e.target.value });
    });
    document.getElementById('vaultFontSel').addEventListener('change', (e) => {
      window.ShriApp.applyFontScale(e.target.value);
      window.ShriDB.savePrefs({ fontScale: e.target.value });
    });
    document.getElementById('vaultSpeedSel').addEventListener('change', (e) => {
      window.ShriDB.savePrefs({ defaultSpeed: Number(e.target.value) || 1 });
    });
    document.getElementById('vaultLoopToggle').addEventListener('change', (e) => {
      window.ShriDB.savePrefs({ autoLoopClips: e.target.checked });
    });

    document.getElementById('vaultRefreshQuota').addEventListener('click', () => render());

    // Export plain or AES-256-GCM encrypted archive
    document.getElementById('vaultExportBtn').addEventListener('click', async () => {
      const pass = document.getElementById('vaultExportPass').value;
      const archive = await window.ShriAdapter.exportFullArchive();
      const stamp = new Date().toISOString().slice(0, 10);
      if (pass && pass.trim().length > 0) {
        const encrypted = await encryptJson(archive, pass.trim());
        window.ShriApp.downloadFile(`shri-sarvam-vault-${stamp}.enc.json`, JSON.stringify(encrypted, null, 2));
      } else {
        window.ShriApp.downloadFile(`shri-sarvam-backup-${stamp}.json`, JSON.stringify(archive, null, 2));
      }
      window.ShriApp.toast(t('backupExported'), 'success');
    });

    // Import archive
    document.getElementById('vaultImportFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const raw = JSON.parse(await file.text());
        let data = raw;
        if (raw.schema === 'shri-sarvam-encrypted-archive/v1') {
          const pass = document.getElementById('vaultImportPass').value.trim();
          if (!pass) {
            window.ShriApp.toast(t('backupInvalid'), 'error');
            return;
          }
          data = await decryptJson(raw, pass);
        }
        await window.ShriAdapter.importFullArchive(data);
        const np = window.ShriDB.getPrefs();
        window.ShriApp.applyTheme(np.theme);
        window.ShriApp.applyFontScale(np.fontScale);
        window.ShriApp.refreshAllLanguage();
        window.ShriApp.toast(t('backupImported'), 'success');
      } catch (_) {
        window.ShriApp.toast(t('backupInvalid'), 'error');
      }
    });

    // Demo controls
    document.getElementById('vaultLoadDemoBtn').addEventListener('click', async () => {
      await window.ShriDemo.loadDemo();
      window.ShriApp.toast(t('demoLoaded'), 'success');
      render();
    });
    document.getElementById('vaultClearDemoBtn').addEventListener('click', async () => {
      await window.ShriDemo.clearDemo();
      window.ShriApp.toast(t('demoCleared'), 'success');
      render();
    });

    // Cache & Reset
    document.getElementById('vaultClearCacheBtn').addEventListener('click', async () => {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith('shri-sarvam-')).map((k) => caches.delete(k)));
      }
      window.ShriApp.toast(t('cacheCleared'), 'success');
      render();
    });
    document.getElementById('vaultResetAllBtn').addEventListener('click', async () => {
      if (!window.confirm(t('resetConfirm'))) return;
      await window.ShriDB.clearAll();
      window.ShriDB.resetPrefs();
      window.ShriApp.applyTheme('light');
      window.ShriApp.applyFontScale('md');
      window.ShriApp.toast(t('resetDone'), 'success');
      window.ShriApp.navigate('home');
    });
  }

  return { render };
})();
