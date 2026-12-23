/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriStudio = (() => {
  let publishTab = 'video'; // video | clip | post

  function parseChapters(rawText) {
    return String(rawText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const m = line.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s+(.+)$/);
        if (!m) return null;
        const time = m[3]
          ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])
          : Number(m[1]) * 60 + Number(m[2]);
        return { time, label: m[4].trim() };
      })
      .filter(Boolean);
  }

  function parseTags(raw) {
    return [...new Set(
      String(raw || '')
        .split(/[\s,]+/)
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => (x.startsWith('#') ? x : `#${x}`))
    )];
  }

  function parseDurationSec(str) {
    const m = String(str || '').trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return 180;
    return Math.max(10, Number(m[1]) * 60 + Number(m[2]));
  }

  async function render(opts = {}) {
    const panel = document.getElementById('view-studio');
    if (!panel) return;
    if (opts.tab) publishTab = opts.tab;

    const t = window.ShriI18n.t;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const profile = prefs.profile;

    const [feeds, videos, clips, posts] = await Promise.all([
      window.ShriDB.getAll('feeds'),
      window.ShriDB.getAll('videos'),
      window.ShriDB.getAll('clips'),
      window.ShriDB.getAll('posts')
    ]);

    const localCount =
      videos.filter((v) => v.isLocal && !v.isDemo).length +
      clips.filter((c) => c.isLocal && !c.isDemo).length +
      posts.filter((p) => p.isLocal && !p.isDemo).length;

    let formHtml = '';
    if (publishTab === 'video') {
      formHtml = `
        <form id="studioVideoForm" class="form-grid">
          <div class="field">
            <label class="field-label" for="svTitle">${esc(t('fieldTitle'))}</label>
            <input class="input" id="svTitle" required>
          </div>
          <div class="field">
            <label class="field-label" for="svDesc">${esc(t('fieldDesc'))}</label>
            <textarea class="textarea" id="svDesc"></textarea>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="svCat">${esc(t('fieldCategory'))}</label>
              <select class="select" id="svCat">
                <option value="education">${esc(t('vidCatEducation'))}</option>
                <option value="science">${esc(t('vidCatScience'))}</option>
                <option value="philosophy">${esc(t('vidCatPhilosophy'))}</option>
                <option value="technology">${esc(t('vidCatTechnology'))}</option>
                <option value="culture">${esc(t('vidCatCulture'))}</option>
                <option value="tutorials">${esc(t('vidCatTutorials'))}</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="svDur">${esc(t('fieldDuration'))}</label>
              <input class="input" id="svDur" value="05:00" placeholder="08:45">
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="svMediaUrl">${esc(t('fieldMediaUrl'))}</label>
            <input class="input" id="svMediaUrl" type="url" placeholder="https://example.org/video.mp4">
          </div>
          <div class="field">
            <label class="field-label" for="svFile">${esc(t('fieldLocalFile'))}</label>
            <input class="input" id="svFile" type="file" accept="video/*">
            <span class="field-hint">${esc(t('studioLocalNote'))}</span>
          </div>
          <div class="field">
            <label class="field-label" for="svThumb">${esc(t('fieldThumbnail'))}</label>
            <input class="input" id="svThumb" type="url" placeholder="https://example.org/poster.jpg">
          </div>
          <div class="field">
            <label class="field-label" for="svChapters">${esc(t('fieldChapters'))}</label>
            <textarea class="textarea" id="svChapters" style="min-height:74px;" placeholder="00:00 Introduction&#10;01:30 Key Concept"></textarea>
          </div>
          <div class="field">
            <label class="field-label" for="svTags">${esc(t('fieldTags'))}</label>
            <input class="input" id="svTags" placeholder="#ShriSarvam #Education">
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('publishVideoBtn'))}</button>
        </form>`;
    } else if (publishTab === 'clip') {
      formHtml = `
        <form id="studioClipForm" class="form-grid">
          <div class="field">
            <label class="field-label" for="scCaption">${esc(t('fieldClipCaption'))}</label>
            <textarea class="textarea" id="scCaption" required placeholder="Short vertical clip insight... #ShriSarvam"></textarea>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="scMediaUrl">${esc(t('fieldMediaUrl'))}</label>
              <input class="input" id="scMediaUrl" type="url" placeholder="https://example.org/clip.mp4">
            </div>
            <div class="field">
              <label class="field-label" for="scDur">${esc(t('fieldDuration'))}</label>
              <input class="input" id="scDur" value="00:25" placeholder="00:30">
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="scFile">${esc(t('fieldLocalFile'))}</label>
            <input class="input" id="scFile" type="file" accept="video/*">
            <span class="field-hint">${esc(t('studioLocalNote'))}</span>
          </div>
          <div class="field">
            <label class="field-label" for="scTags">${esc(t('fieldTags'))}</label>
            <input class="input" id="scTags" placeholder="#ShriSarvam #ShortClip">
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('publishClipBtn'))}</button>
        </form>`;
    } else {
      formHtml = `
        <form id="studioPostForm" class="form-grid">
          <div class="field">
            <label class="field-label" for="spText">${esc(t('navMicroblog'))}</label>
            <textarea class="textarea" id="spText" maxlength="500" required placeholder="${esc(t('mbComposerPlaceholder'))}"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">${esc(t('mbPublish'))}</button>
        </form>`;
    }

    panel.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${esc(t('studioTitle'))}</h1>
          <p class="view-subtitle">${esc(t('studioSubtitle'))}</p>
        </div>
        <span class="badge badge-brand">${esc(t('localItemsCount'))}: ${localCount}</span>
      </div>

      <div class="two-col-grid">
        <!-- Publish Workspace -->
        <div class="studio-card">
          <div class="filter-row" style="margin-bottom:0.25rem;">
            <button type="button" class="chip ${publishTab === 'video' ? 'active' : ''}" data-st-tab="video">${esc(t('publishTabVideo'))}</button>
            <button type="button" class="chip ${publishTab === 'clip' ? 'active' : ''}" data-st-tab="clip">${esc(t('publishTabClip'))}</button>
            <button type="button" class="chip ${publishTab === 'post' ? 'active' : ''}" data-st-tab="post">${esc(t('publishTabPost'))}</button>
          </div>
          ${formHtml}
        </div>

        <!-- Profile & Decentralized Feeds -->
        <div style="display:flex;flex-direction:column;gap:1rem;">
          <div class="studio-card">
            <h2>${esc(t('profileTitle'))}</h2>
            <form id="profileForm" class="form-grid">
              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="profName">${esc(t('profileName'))}</label>
                  <input class="input" id="profName" value="${esc(profile.name)}" required>
                </div>
                <div class="field">
                  <label class="field-label" for="profHandle">${esc(t('profileHandle'))}</label>
                  <input class="input" id="profHandle" value="${esc(profile.handle)}" required>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="profBio">${esc(t('profileBio'))}</label>
                <textarea class="textarea" id="profBio" style="min-height:68px;">${esc(profile.bio)}</textarea>
              </div>
              <button type="submit" class="btn btn-sm">${esc(t('profileSave'))}</button>
            </form>
          </div>

          <div class="studio-card">
            <h2>${esc(t('feedsTitle'))}</h2>
            <p class="field-hint">${esc(t('feedsDesc'))}</p>
            <form id="feedSubForm" style="display:flex;gap:0.45rem;flex-wrap:wrap;">
              <input class="input" id="feedUrlInput" type="url" style="flex:1;min-width:200px;" placeholder="${esc(t('feedUrlPlaceholder'))}" required>
              <button type="submit" class="btn btn-primary btn-sm">${esc(t('feedSubscribe'))}</button>
            </form>

            ${feeds.length ? feeds.map((f) => `
              <div class="feed-list-item">
                <div style="min-width:0;flex:1;">
                  <strong style="display:block;font-size:var(--fs-sm);">${esc(f.title)}</strong>
                  <div class="field-hint" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(f.url)}</div>
                  <div class="field-hint">${f.counts?.videos || 0} videos · ${f.counts?.clips || 0} clips · ${f.counts?.posts || 0} posts</div>
                </div>
                <div style="display:flex;gap:0.35rem;">
                  <button type="button" class="btn btn-sm" data-feed-refresh="${esc(f.id)}">${esc(t('feedRefresh'))}</button>
                  <button type="button" class="btn btn-sm btn-danger" data-feed-rm="${esc(f.id)}">${esc(t('feedRemove'))}</button>
                </div>
              </div>
            `).join('') : ''}

            <hr class="divider" style="margin:0.4rem 0;">
            <h3>${esc(t('exportFeedTitle'))}</h3>
            <p class="field-hint">${esc(t('exportFeedDesc'))}</p>
            <button type="button" class="btn btn-sm" id="exportFeedJsonBtn">${esc(t('exportFeedBtn'))}</button>
          </div>

          <div class="studio-card">
            <h3>${esc(t('backendHookTitle'))}</h3>
            <p class="field-hint">${esc(t('backendHookDesc'))}</p>
            <span class="badge badge-teal">${esc(t('adapterModeLabel'))}: ${esc(window.ShriAdapter.getMode())}</span>
          </div>
        </div>
      </div>
    `;

    // Tab switches
    panel.querySelectorAll('[data-st-tab]').forEach((b) => b.addEventListener('click', () => {
      publishTab = b.dataset.stTab;
      render();
    }));

    // Profile Save
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      let handle = document.getElementById('profHandle').value.trim();
      if (!handle.startsWith('@')) handle = `@${handle}`;
      const updated = {
        ...profile,
        name: document.getElementById('profName').value.trim() || 'Shri Creator',
        handle,
        bio: document.getElementById('profBio').value.trim()
      };
      window.ShriDB.savePrefs({ profile: updated });
      await window.ShriDB.put('channels', {
        id: handle,
        name: updated.name,
        handle,
        bio: updated.bio,
        avatar: updated.avatar || '',
        isLocal: true
      });
      window.ShriApp.toast(t('profileSaved'), 'success');
      render();
    });

    // Video Publish
    const vidForm = document.getElementById('studioVideoForm');
    if (vidForm) {
      vidForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curProf = window.ShriDB.getPrefs().profile;
        const title = document.getElementById('svTitle').value.trim();
        const desc = document.getElementById('svDesc').value.trim();
        const cat = document.getElementById('svCat').value;
        const durStr = document.getElementById('svDur').value.trim() || '05:00';
        const mediaUrl = document.getElementById('svMediaUrl').value.trim();
        const posterUrl = document.getElementById('svThumb').value.trim();
        const file = document.getElementById('svFile').files?.[0];
        const chapters = parseChapters(document.getElementById('svChapters').value);
        const tags = parseTags(document.getElementById('svTags').value);

        const vidId = window.ShriDB.uid('vid');
        let blobId = '';
        if (file) {
          blobId = `blob_${vidId}`;
          await window.ShriAdapter.saveMediaBlob(blobId, file, { name: file.name, type: file.type });
        }

        await window.ShriAdapter.upsert('videos', {
          id: vidId,
          title,
          description: desc,
          category: cat,
          channelName: curProf.name,
          channelHandle: curProf.handle,
          duration: durStr,
          durationSec: parseDurationSec(durStr),
          mediaUrl,
          blobId,
          poster: posterUrl || '',
          chapters,
          tags,
          views: 0,
          likes: 0,
          symbol: (title || 'श').charAt(0),
          palette: ['#C23B0E', '#4F1028'],
          isLocal: true,
          isDemo: false,
          createdAt: new Date().toISOString()
        });
        window.ShriApp.toast(t('videoPublished'), 'success');
        window.ShriApp.navigate('videos', { watchId: vidId });
      });
    }

    // Clip Publish
    const clipForm = document.getElementById('studioClipForm');
    if (clipForm) {
      clipForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curProf = window.ShriDB.getPrefs().profile;
        const caption = document.getElementById('scCaption').value.trim();
        const mediaUrl = document.getElementById('scMediaUrl').value.trim();
        const durStr = document.getElementById('scDur').value.trim() || '00:25';
        const file = document.getElementById('scFile').files?.[0];
        const tags = parseTags(`${document.getElementById('scTags').value} ${(caption.match(/#[\p{L}\p{N}_]+/gu) || []).join(' ')}`);

        const clipId = window.ShriDB.uid('clip');
        let blobId = '';
        if (file) {
          blobId = `blob_${clipId}`;
          await window.ShriAdapter.saveMediaBlob(blobId, file, { name: file.name, type: file.type });
        }

        await window.ShriAdapter.upsert('clips', {
          id: clipId,
          channelName: curProf.name,
          channelHandle: curProf.handle,
          caption,
          mediaUrl,
          blobId,
          durationSec: parseDurationSec(durStr),
          tags,
          likes: 0,
          symbol: (caption || 'श').charAt(0),
          palette: ['#0F6D66', '#1E3A5F'],
          isLocal: true,
          isDemo: false,
          createdAt: new Date().toISOString()
        });
        window.ShriApp.toast(t('clipPublished'), 'success');
        window.ShriApp.navigate('clips', { focusClipId: clipId });
      });
    }

    // Microblog Post Publish from Studio
    const postForm = document.getElementById('studioPostForm');
    if (postForm) {
      postForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const curProf = window.ShriDB.getPrefs().profile;
        const text = document.getElementById('spText').value.trim();
        if (!text) return;
        await window.ShriAdapter.upsert('posts', {
          id: window.ShriDB.uid('post'),
          channelName: curProf.name,
          channelHandle: curProf.handle,
          text,
          tags: parseTags((text.match(/#[\p{L}\p{N}_]+/gu) || []).join(' ')),
          likes: 0,
          reposts: 0,
          isLocal: true,
          isDemo: false,
          createdAt: new Date().toISOString()
        });
        window.ShriApp.toast(t('mbPublish'), 'success');
        window.ShriApp.navigate('microblog');
      });
    }

    // Subscribe to External JSON Community Feed
    document.getElementById('feedSubForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = document.getElementById('feedUrlInput').value.trim();
      try {
        await window.ShriAdapter.subscribeFeed(url);
        window.ShriApp.toast(t('feedSubscribedOk'), 'success');
        render();
      } catch (_) {
        window.ShriApp.toast(t('feedError'), 'error');
      }
    });

    panel.querySelectorAll('[data-feed-refresh]').forEach((btn) => btn.addEventListener('click', async () => {
      try {
        await window.ShriAdapter.refreshFeed(btn.dataset.feedRefresh);
        window.ShriApp.toast(t('feedRefreshedOk'), 'success');
        render();
      } catch (_) {
        window.ShriApp.toast(t('feedError'), 'error');
      }
    }));

    panel.querySelectorAll('[data-feed-rm]').forEach((btn) => btn.addEventListener('click', async () => {
      await window.ShriAdapter.removeFeed(btn.dataset.feedRm);
      render();
    }));

    // Export Portable Channel Feed JSON
    document.getElementById('exportFeedJsonBtn').addEventListener('click', async () => {
      const payload = await window.ShriAdapter.buildPortableChannelFeed();
      window.ShriApp.downloadFile('shri-feed.json', JSON.stringify(payload, null, 2), 'application/json');
      window.ShriApp.toast(t('exportFeedDone'), 'success');
    });
  }

  return { render };
})();
