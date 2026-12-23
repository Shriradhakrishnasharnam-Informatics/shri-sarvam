/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriVideos = (() => {
  let subTab = 'explore'; // explore | watchlater | playlists | history | channels
  let activeCategory = 'all';
  let watchId = null;
  let activeChannelHandle = null;
  let theaterWide = false;
  let activeCanvasPlayer = null;
  let activeBlobUrl = null;
  let historySaveTimer = null;

  const CATEGORIES = [
    { id: 'all', key: 'vidCatAll' },
    { id: 'education', key: 'vidCatEducation' },
    { id: 'science', key: 'vidCatScience' },
    { id: 'philosophy', key: 'vidCatPhilosophy' },
    { id: 'technology', key: 'vidCatTechnology' },
    { id: 'culture', key: 'vidCatCulture' },
    { id: 'tutorials', key: 'vidCatTutorials' }
  ];

  function destroyActivePlayer() {
    if (activeCanvasPlayer) {
      activeCanvasPlayer.destroy();
      activeCanvasPlayer = null;
    }
    if (activeBlobUrl) {
      URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = null;
    }
    clearInterval(historySaveTimer);
    historySaveTimer = null;
  }

  function onLeave() {
    destroyActivePlayer();
  }

  // Convert .srt subtitle text to .vtt Data URI so HTML5 <track> renders both formats
  function srtToVtt(srtText) {
    if (String(srtText).trim().startsWith('WEBVTT')) return srtText;
    const normalized = String(srtText)
      .replace(/\r\n/g, '\n')
      .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
    return `WEBVTT\n\n${normalized}`;
  }

  function buildVideoCard(v, historyMap) {
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const t = window.ShriI18n.t;
    const hist = historyMap[v.id];
    const pct = hist && v.durationSec ? Math.min(100, Math.round(((hist.positionSec || 0) / v.durationSec) * 100)) : 0;
    const posterSrc = v.poster || window.ShriDemo.makePosterSvg({
      title: pick(v.title).slice(0, 26),
      subtitle: v.channelName || 'Shri Sarvam',
      accentA: (v.palette && v.palette[0]) || '#D84315',
      accentB: (v.palette && v.palette[1]) || '#3D1D14',
      symbol: v.symbol || '▶'
    });

    return `<article class="video-card" data-watch-id="${esc(v.id)}">
      <div class="video-thumb-wrap">
        <img src="${esc(posterSrc)}" alt="${esc(pick(v.title))}" loading="lazy">
        <span class="video-duration-badge">${esc(v.duration || window.ShriApp.formatDuration(v.durationSec || 0))}</span>
        ${pct > 0 ? `<div class="video-progress-bar"><span style="width:${pct}%"></span></div>` : ''}
      </div>
      <div class="video-card-body">
        ${window.ShriApp.avatarHtml(v.channelName, v.channelHandle === '@shri_informatics' ? './favicon.svg' : '', 'avatar-sm')}
        <div class="video-card-meta">
          <div class="video-card-title">${esc(pick(v.title))}</div>
          <div class="video-card-sub">${esc(v.channelName)}</div>
          <div class="video-card-sub">${window.ShriI18n.formatCount(v.views || 0)} ${esc(t('views'))} · ${esc(window.ShriI18n.formatRelative(v.createdAt))}</div>
        </div>
      </div>
    </article>`;
  }

  async function renderCommentsBlock(videoId) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const allComments = (await window.ShriDB.getAll('comments'))
      .filter((c) => c.targetType === 'video' && c.targetId === videoId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const roots = allComments.filter((c) => !c.parentId);
    const byParent = {};
    allComments.filter((c) => c.parentId).forEach((c) => {
      if (!byParent[c.parentId]) byParent[c.parentId] = [];
      byParent[c.parentId].push(c);
    });

    const renderItem = (c) => `
      <div class="comment-item">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
          <strong style="font-size:var(--fs-sm);">${esc(c.authorName)} <span class="field-hint">${esc(c.authorHandle)}</span></strong>
          <span class="field-hint">${esc(window.ShriI18n.formatRelative(c.createdAt))}</span>
        </div>
        <div style="font-size:var(--fs-sm);">${esc(pick(c.text))}</div>
        <div>
          <button type="button" class="post-action-btn" data-vid-reply-toggle="${esc(c.id)}">${esc(t('reply'))}</button>
        </div>
        <div class="comment-replies" id="vidReplies-${esc(c.id)}">
          ${(byParent[c.id] || []).map((r) => `
            <div class="comment-item" style="background:var(--bg-surface);">
              <strong style="font-size:var(--fs-xs);">${esc(r.authorName)} <span class="field-hint">${esc(r.authorHandle)} · ${esc(window.ShriI18n.formatRelative(r.createdAt))}</span></strong>
              <div style="font-size:var(--fs-sm);">${esc(pick(r.text))}</div>
            </div>
          `).join('')}
        </div>
      </div>`;

    return `
      <div class="comments-section">
        <h3>${esc(t('commentsTitle'))} (${allComments.length})</h3>
        <form id="videoCommentForm" style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <input type="text" class="input" id="videoCommentInput" style="flex:1;min-width:200px;" placeholder="${esc(t('commentPlaceholder'))}" required>
          <button type="submit" class="btn btn-primary btn-sm">${esc(t('postComment'))}</button>
        </form>
        ${roots.map(renderItem).join('')}
      </div>`;
  }

  async function renderWatchView(panel, videos, historyMap) {
    destroyActivePlayer();
    const video = videos.find((v) => v.id === watchId);
    if (!video) {
      watchId = null;
      return render();
    }

    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const isLiked = (prefs.likedVideos || []).includes(video.id);
    const isSaved = (prefs.watchLater || []).includes(video.id);
    const isFollowing = (prefs.followingChannels || []).includes(video.channelHandle);
    const startSec = historyMap[video.id]?.positionSec || 0;

    // Resolve local blob if stored in IndexedDB
    let mediaSrc = video.mediaUrl || '';
    if (!mediaSrc && video.blobId) {
      activeBlobUrl = await window.ShriAdapter.getMediaBlobUrl(video.blobId);
      mediaSrc = activeBlobUrl || '';
    }
    const useHtml5Video = Boolean(mediaSrc);

    const queueVideos = videos.filter((v) => v.id !== video.id);
    const commentsHtml = await renderCommentsBlock(video.id);

    panel.innerHTML = `
      <div class="view-header" style="margin-bottom:0.85rem;">
        <button type="button" class="btn btn-sm" id="backToVideosBtn">← ${esc(t('backToVideos'))}</button>
        <div class="view-header-actions">
          <label class="btn btn-sm" style="cursor:pointer;">
            ${esc(t('loadLocalVideo'))}
            <input type="file" id="theaterLocalFile" accept="video/*" hidden>
          </label>
          <button type="button" class="btn btn-sm" id="theaterToggleBtn">${esc(t(theaterWide ? 'exitTheater' : 'theaterMode'))}</button>
        </div>
      </div>

      <div class="theater-layout ${theaterWide ? 'theater-wide' : ''}" id="theaterLayout">
        <div>
          <div class="player-stage" id="playerStage">
            ${useHtml5Video
              ? `<video id="theaterVideoEl" controls playsinline preload="metadata" src="${esc(mediaSrc)}" poster="${esc(video.poster || '')}"></video>`
              : `<canvas id="theaterCanvasEl" width="960" height="540" aria-label="${esc(pick(video.title))}"></canvas>`}
          </div>

          <div class="player-controls-bar">
            <button type="button" class="btn btn-primary btn-sm" id="ctrlPlayPause">${esc(t('playPause'))}</button>
            <input type="range" id="ctrlScrubber" min="0" max="${Math.max(10, video.durationSec || 120)}" value="${Math.floor(startSec)}" style="flex:1;min-width:120px;accent-color:var(--brand-primary);" aria-label="Seek">
            <span id="ctrlTimeReadout" class="field-hint" style="font-variant-numeric:tabular-nums;min-width:96px;text-align:center;">${window.ShriApp.formatDuration(startSec)} / ${window.ShriApp.formatDuration(video.durationSec || 120)}</span>
            <label class="field-hint" style="display:inline-flex;align-items:center;gap:0.35rem;">
              ${esc(t('speedLabel'))}
              <select id="ctrlSpeed" class="select" style="width:auto;padding:0.25rem 0.45rem;font-size:var(--fs-xs);">
                ${[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((sp) => `<option value="${sp}" ${(prefs.defaultSpeed || 1) === sp ? 'selected' : ''}>${sp}x</option>`).join('')}
              </select>
            </label>
            <label class="btn btn-sm" style="cursor:pointer;">
              ${esc(t('subtitleLoad'))}
              <input type="file" id="ctrlSubFile" accept=".vtt,.srt" hidden>
            </label>
            <button type="button" class="btn btn-sm" id="ctrlPipBtn">${esc(t('pipMode'))}</button>
          </div>

          ${!useHtml5Video ? `<p class="field-hint" style="margin-top:0.45rem;">${esc(t('canvasFallbackNote'))}</p>` : ''}

          <div class="player-meta-card">
            <div>
              <h2>${esc(pick(video.title))}</h2>
              <p class="field-hint" style="margin-top:0.25rem;">${window.ShriI18n.formatCount(video.views || 0)} ${esc(t('views'))} · ${esc(window.ShriI18n.formatDate(video.createdAt))}</p>
            </div>

            <div class="player-channel-row">
              <div style="display:flex;align-items:center;gap:0.65rem;">
                ${window.ShriApp.avatarHtml(video.channelName, video.channelHandle === '@shri_informatics' ? './favicon.svg' : '')}
                <div>
                  <div style="font-weight:700;">${esc(video.channelName)}</div>
                  <div class="field-hint">${esc(video.channelHandle)}</div>
                </div>
                <button type="button" class="btn btn-sm ${isFollowing ? '' : 'btn-primary'}" id="theaterFollowBtn">${esc(t(isFollowing ? 'channelSubscribed' : 'channelSubscribe'))}</button>
              </div>

              <div class="view-header-actions">
                <button type="button" class="btn btn-sm ${isLiked ? 'btn-primary' : ''}" id="theaterLikeBtn">
                  ${window.ShriApp.ICONS.heart} ${esc(t(isLiked ? 'liked' : 'like'))} (${(video.likes || 0) + (isLiked ? 1 : 0)})
                </button>
                <button type="button" class="btn btn-sm ${isSaved ? 'btn-primary' : ''}" id="theaterSaveBtn">
                  ${window.ShriApp.ICONS.bookmark} ${esc(t(isSaved ? 'savedWatchLater' : 'saveWatchLater'))}
                </button>
                <button type="button" class="btn btn-sm" id="theaterPlaylistBtn">+ ${esc(t('addToPlaylist'))}</button>
              </div>
            </div>

            <p style="font-size:var(--fs-sm);color:var(--text-secondary);white-space:pre-wrap;">${esc(pick(video.description))}</p>

            ${(video.chapters && video.chapters.length) ? `
              <div>
                <h3 style="font-size:var(--fs-sm);margin-bottom:0.45rem;">${esc(t('chaptersTitle'))}</h3>
                <div class="chapters-list">
                  ${video.chapters.map((ch) => `
                    <button type="button" class="chapter-btn" data-seek-sec="${Number(ch.time) || 0}">
                      <span class="chapter-time">${window.ShriApp.formatDuration(ch.time)}</span>
                      <span>${esc(pick(ch.label))}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <hr class="divider">
            ${commentsHtml}
          </div>
        </div>

        <aside class="queue-panel">
          <h3>${esc(t('upNext'))}</h3>
          ${queueVideos.map((qv) => `
            <button type="button" class="queue-item" data-queue-id="${esc(qv.id)}">
              <div class="queue-thumb">
                <img src="${esc(qv.poster || window.ShriDemo.makePosterSvg({ title: pick(qv.title).slice(0, 18), subtitle: '', accentA: '#D84315', accentB: '#4A1810', symbol: qv.symbol || '▶' }))}" alt="">
              </div>
              <div style="min-width:0;flex:1;">
                <div style="font-size:var(--fs-xs);font-weight:700;color:var(--text-primary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(pick(qv.title))}</div>
                <div class="field-hint">${esc(qv.channelName)} · ${esc(qv.duration || '')}</div>
              </div>
            </button>
          `).join('')}
        </aside>
      </div>
    `;

    // Wire player
    const scrubber = document.getElementById('ctrlScrubber');
    const readout = document.getElementById('ctrlTimeReadout');
    const speedSel = document.getElementById('ctrlSpeed');
    const playPauseBtn = document.getElementById('ctrlPlayPause');
    const videoEl = document.getElementById('theaterVideoEl');
    const canvasEl = document.getElementById('theaterCanvasEl');

    const saveHistory = async (posSec, durSec) => {
      await window.ShriDB.put('history', {
        id: video.id,
        videoId: video.id,
        title: video.title,
        positionSec: Math.floor(posSec),
        durationSec: Math.floor(durSec || video.durationSec || 120),
        updatedAt: Date.now()
      });
    };

    const updateReadout = (cur, dur) => {
      if (scrubber) {
        scrubber.max = Math.max(10, Math.floor(dur));
        scrubber.value = Math.floor(cur);
      }
      if (readout) readout.textContent = `${window.ShriApp.formatDuration(cur)} / ${window.ShriApp.formatDuration(dur)}`;
    };

    const seekTo = (sec) => {
      if (videoEl) {
        videoEl.currentTime = sec;
      } else if (activeCanvasPlayer) {
        activeCanvasPlayer.seek(sec);
      }
    };

    if (videoEl) {
      videoEl.playbackRate = Number(speedSel.value) || 1;
      videoEl.addEventListener('loadedmetadata', () => {
        if (startSec > 2 && startSec < videoEl.duration - 2) videoEl.currentTime = startSec;
        updateReadout(videoEl.currentTime, videoEl.duration);
      });
      videoEl.addEventListener('timeupdate', () => updateReadout(videoEl.currentTime, videoEl.duration));
      playPauseBtn.addEventListener('click', () => { if (videoEl.paused) videoEl.play(); else videoEl.pause(); });
      scrubber.addEventListener('input', () => seekTo(Number(scrubber.value)));
      speedSel.addEventListener('change', () => {
        videoEl.playbackRate = Number(speedSel.value) || 1;
        window.ShriDB.savePrefs({ defaultSpeed: Number(speedSel.value) || 1 });
      });
      historySaveTimer = setInterval(() => {
        if (!videoEl.paused) saveHistory(videoEl.currentTime, videoEl.duration);
      }, 3000);
    } else if (canvasEl) {
      activeCanvasPlayer = window.ShriDemo.createCanvasPlayer(canvasEl, {
        title: pick(video.title),
        symbol: video.symbol || 'श्री',
        palette: video.palette || ['#D84315', '#5D1032'],
        durationSec: video.durationSec || 180,
        startTime: startSec,
        speed: Number(speedSel.value) || 1,
        chapters: video.chapters || [],
        onTimeUpdate: (cur, dur) => updateReadout(cur, dur)
      });
      playPauseBtn.addEventListener('click', () => activeCanvasPlayer.toggle());
      scrubber.addEventListener('input', () => seekTo(Number(scrubber.value)));
      speedSel.addEventListener('change', () => {
        const sp = Number(speedSel.value) || 1;
        activeCanvasPlayer.setSpeed(sp);
        window.ShriDB.savePrefs({ defaultSpeed: sp });
      });
      historySaveTimer = setInterval(() => {
        if (activeCanvasPlayer && activeCanvasPlayer.isPlaying()) {
          saveHistory(activeCanvasPlayer.getCurrentTime(), activeCanvasPlayer.getDuration());
        }
      }, 3000);
    }

    // Immediate view record
    saveHistory(startSec, video.durationSec || 120);

    // Local device video picker overrides current stage for instant local playback
    document.getElementById('theaterLocalFile').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      destroyActivePlayer();
      const url = URL.createObjectURL(file);
      activeBlobUrl = url;
      const stage = document.getElementById('playerStage');
      stage.innerHTML = `<video id="theaterTempVideo" controls autoplay playsinline src="${url}" style="width:100%;height:100%;"></video>`;
      const tempV = document.getElementById('theaterTempVideo');
      tempV.playbackRate = Number(speedSel.value) || 1;
      tempV.addEventListener('timeupdate', () => updateReadout(tempV.currentTime, tempV.duration || 1));
    });

    // Load .vtt / .srt subtitle track
    document.getElementById('ctrlSubFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const raw = await file.text();
      const vtt = srtToVtt(raw);
      const blob = new Blob([vtt], { type: 'text/vtt' });
      const trackUrl = URL.createObjectURL(blob);
      const targetV = document.querySelector('#playerStage video');
      if (targetV) {
        targetV.querySelectorAll('track').forEach((tr) => tr.remove());
        const track = document.createElement('track');
        track.kind = 'subtitles';
        track.label = file.name;
        track.src = trackUrl;
        track.default = true;
        targetV.appendChild(track);
        window.ShriApp.toast(t('subtitleLoaded'), 'success');
      } else {
        window.ShriApp.toast(t('subtitleLoaded'), 'info');
      }
    });

    document.getElementById('ctrlPipBtn').addEventListener('click', async () => {
      const targetV = document.querySelector('#playerStage video');
      if (targetV && document.pictureInPictureEnabled) {
        try {
          if (document.pictureInPictureElement) await document.exitPictureInPicture();
          else await targetV.requestPictureInPicture();
        } catch (_) {
          window.ShriApp.toast(t('noPipSupport'), 'warn');
        }
      } else {
        window.ShriApp.toast(t('noPipSupport'), 'info');
      }
    });

    document.getElementById('backToVideosBtn').addEventListener('click', () => {
      destroyActivePlayer();
      watchId = null;
      render();
    });

    document.getElementById('theaterToggleBtn').addEventListener('click', () => {
      theaterWide = !theaterWide;
      document.getElementById('theaterLayout').classList.toggle('theater-wide', theaterWide);
      document.getElementById('theaterToggleBtn').textContent = t(theaterWide ? 'exitTheater' : 'theaterMode');
    });

    panel.querySelectorAll('[data-seek-sec]').forEach((btn) => {
      btn.addEventListener('click', () => seekTo(Number(btn.dataset.seekSec)));
    });

    panel.querySelectorAll('[data-queue-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        watchId = btn.dataset.queueId;
        render();
      });
    });

    document.getElementById('theaterLikeBtn').addEventListener('click', () => {
      const cur = window.ShriDB.getPrefs().likedVideos || [];
      const next = cur.includes(video.id) ? cur.filter((x) => x !== video.id) : [...cur, video.id];
      window.ShriDB.savePrefs({ likedVideos: next });
      render();
    });

    document.getElementById('theaterSaveBtn').addEventListener('click', () => {
      const cur = window.ShriDB.getPrefs().watchLater || [];
      const next = cur.includes(video.id) ? cur.filter((x) => x !== video.id) : [...cur, video.id];
      window.ShriDB.savePrefs({ watchLater: next });
      render();
    });

    document.getElementById('theaterFollowBtn').addEventListener('click', () => {
      const cur = window.ShriDB.getPrefs().followingChannels || [];
      const next = cur.includes(video.channelHandle)
        ? cur.filter((x) => x !== video.channelHandle)
        : [...cur, video.channelHandle];
      window.ShriDB.savePrefs({ followingChannels: next });
      render();
    });

    document.getElementById('theaterPlaylistBtn').addEventListener('click', () => openPlaylistModal(video.id));

    // Comment submit
    const cmtForm = document.getElementById('videoCommentForm');
    if (cmtForm) {
      cmtForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('videoCommentInput');
        const txt = input.value.trim();
        if (!txt) return;
        const p = window.ShriDB.getPrefs().profile;
        await window.ShriDB.put('comments', {
          id: window.ShriDB.uid('cmt'),
          targetType: 'video',
          targetId: video.id,
          parentId: null,
          authorName: p.name,
          authorHandle: p.handle,
          text: txt,
          isDemo: false,
          createdAt: new Date().toISOString()
        });
        render();
      });
    }

    // Threaded reply buttons
    panel.querySelectorAll('[data-vid-reply-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.vidReplyToggle;
        const host = document.getElementById(`vidReplies-${pid}`);
        if (!host || host.querySelector('.inline-reply-form')) return;
        const form = document.createElement('form');
        form.className = 'inline-reply-form';
        form.style.cssText = 'display:flex;gap:0.4rem;margin-top:0.35rem;';
        form.innerHTML = `<input class="input" style="flex:1;" placeholder="${esc(t('replyPlaceholder'))}" required><button class="btn btn-primary btn-sm" type="submit">${esc(t('reply'))}</button>`;
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const val = form.querySelector('input').value.trim();
          if (!val) return;
          const p = window.ShriDB.getPrefs().profile;
          await window.ShriDB.put('comments', {
            id: window.ShriDB.uid('cmt'),
            targetType: 'video',
            targetId: video.id,
            parentId: pid,
            authorName: p.name,
            authorHandle: p.handle,
            text: val,
            isDemo: false,
            createdAt: new Date().toISOString()
          });
          render();
        });
        host.prepend(form);
        form.querySelector('input').focus();
      });
    });
  }

  async function openPlaylistModal(videoId) {
    const t = window.ShriI18n.t;
    const esc = window.ShriApp.esc;
    const playlists = await window.ShriDB.getAll('playlists');

    const bodyHtml = `
      <div style="display:flex;flex-direction:column;gap:0.65rem;">
        ${playlists.map((pl) => {
          const has = (pl.videoIds || []).includes(videoId);
          return `<label style="display:flex;align-items:center;gap:0.6rem;padding:0.55rem;border:1px solid var(--border-subtle);border-radius:var(--radius-xs);cursor:pointer;">
            <input type="checkbox" data-pl-toggle="${esc(pl.id)}" ${has ? 'checked' : ''}>
            <strong style="flex:1;">${esc(pl.name)}</strong>
            <span class="field-hint">${(pl.videoIds || []).length} ${esc(t('channelVideosCount'))}</span>
          </label>`;
        }).join('')}
        <form id="modalNewPlaylistForm" style="display:flex;gap:0.45rem;margin-top:0.5rem;">
          <input type="text" class="input" id="modalNewPlName" placeholder="${esc(t('playlistPlaceholder'))}" required>
          <button type="submit" class="btn btn-primary btn-sm">${esc(t('createPlaylist'))}</button>
        </form>
      </div>`;

    window.ShriApp.openModal({
      title: t('addToPlaylist'),
      bodyHtml,
      footerHtml: `<button type="button" class="btn btn-sm" id="modalPlDone">${esc(t('closeBtn'))}</button>`,
      onMount: (bodyEl, footerEl) => {
        footerEl.querySelector('#modalPlDone').addEventListener('click', window.ShriApp.closeModal);
        bodyEl.querySelectorAll('[data-pl-toggle]').forEach((cb) => {
          cb.addEventListener('change', async () => {
            const pl = await window.ShriDB.get('playlists', cb.dataset.plToggle);
            if (!pl) return;
            const ids = new Set(pl.videoIds || []);
            if (cb.checked) ids.add(videoId); else ids.delete(videoId);
            pl.videoIds = [...ids];
            await window.ShriDB.put('playlists', pl);
          });
        });
        bodyEl.querySelector('#modalNewPlaylistForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = bodyEl.querySelector('#modalNewPlName').value.trim();
          if (!name) return;
          await window.ShriDB.put('playlists', {
            id: window.ShriDB.uid('pl'),
            name,
            videoIds: [videoId],
            isDemo: false,
            createdAt: new Date().toISOString()
          });
          openPlaylistModal(videoId);
        });
      }
    });
  }

  async function render(opts = {}) {
    const panel = document.getElementById('view-videos');
    if (!panel) return;
    if (opts.watchId) watchId = opts.watchId;
    if (opts.tab) subTab = opts.tab;
    if (opts.channelHandle) activeChannelHandle = opts.channelHandle;

    const [videos, channels, history, playlists] = await Promise.all([
      window.ShriDB.getAll('videos'),
      window.ShriDB.getAll('channels'),
      window.ShriDB.getAll('history'),
      window.ShriDB.getAll('playlists')
    ]);

    videos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const historyMap = {};
    history.forEach((h) => { historyMap[h.videoId || h.id] = h; });

    if (watchId) {
      return renderWatchView(panel, videos, historyMap);
    }

    destroyActivePlayer();
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();

    let bodyContent = '';

    if (subTab === 'explore') {
      const list = activeCategory === 'all' ? videos : videos.filter((v) => v.category === activeCategory);
      bodyContent = `
        <div class="filter-row-scroll">
          ${CATEGORIES.map((c) => `<button type="button" class="chip ${activeCategory === c.id ? 'active' : ''}" data-vid-cat="${c.id}">${esc(t(c.key))}</button>`).join('')}
        </div>
        ${list.length
          ? `<div class="video-grid">${list.map((v) => buildVideoCard(v, historyMap)).join('')}</div>`
          : `<div class="empty-state"><h3>${esc(t('noVideosFound'))}</h3><button type="button" class="btn btn-primary btn-sm" id="vidEmptyStudioBtn">${esc(t('addVideoCta'))}</button></div>`}
      `;
    } else if (subTab === 'watchlater') {
      const ids = prefs.watchLater || [];
      const list = videos.filter((v) => ids.includes(v.id));
      bodyContent = list.length
        ? `<div class="video-grid">${list.map((v) => buildVideoCard(v, historyMap)).join('')}</div>`
        : `<div class="empty-state"><h3>${esc(t('watchLaterEmpty'))}</h3></div>`;
    } else if (subTab === 'history') {
      const histIds = history.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).map((h) => h.videoId || h.id);
      const list = histIds.map((id) => videos.find((v) => v.id === id)).filter(Boolean);
      bodyContent = list.length
        ? `<div style="margin-bottom:0.85rem;"><button type="button" class="btn btn-sm btn-danger" id="clearVidHistoryBtn">${esc(t('clearHistory'))}</button></div>
           <div class="video-grid">${list.map((v) => buildVideoCard(v, historyMap)).join('')}</div>`
        : `<div class="empty-state"><h3>${esc(t('historyEmpty'))}</h3></div>`;
    } else if (subTab === 'playlists') {
      bodyContent = `
        <form id="newPlaylistForm" style="display:flex;gap:0.5rem;max-width:440px;margin-bottom:1.15rem;">
          <input type="text" class="input" id="newPlaylistName" placeholder="${esc(t('playlistPlaceholder'))}" required>
          <button type="submit" class="btn btn-primary btn-sm">${esc(t('createPlaylist'))}</button>
        </form>
        ${playlists.length ? playlists.map((pl) => {
          const plVids = (pl.videoIds || []).map((id) => videos.find((v) => v.id === id)).filter(Boolean);
          return `<div class="card" style="padding:1rem;margin-bottom:1rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.6rem;margin-bottom:0.75rem;">
              <h3>${esc(pl.name)} <span class="field-hint">(${plVids.length})</span></h3>
              <button type="button" class="btn btn-sm btn-danger" data-del-pl="${esc(pl.id)}">${esc(t('deletePlaylist'))}</button>
            </div>
            ${plVids.length ? `<div class="video-grid">${plVids.map((v) => buildVideoCard(v, historyMap)).join('')}</div>` : `<p class="field-hint">${esc(t('noVideosFound'))}</p>`}
          </div>`;
        }).join('') : `<div class="empty-state"><h3>${esc(t('playlistEmpty'))}</h3></div>`}
      `;
    } else if (subTab === 'channels') {
      const following = prefs.followingChannels || [];
      if (activeChannelHandle) {
        const ch = channels.find((c) => c.handle === activeChannelHandle) || { name: activeChannelHandle, handle: activeChannelHandle, bio: '' };
        const chVids = videos.filter((v) => v.channelHandle === activeChannelHandle);
        const isFol = following.includes(ch.handle);
        bodyContent = `
          <div style="margin-bottom:0.75rem;"><button type="button" class="btn btn-sm" id="backChannelsList">← ${esc(t('vidTabChannels'))}</button></div>
          <div class="channel-banner">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              ${window.ShriApp.avatarHtml(ch.name, ch.avatar, 'avatar-lg')}
              <div>
                <h2>${esc(ch.name)}</h2>
                <div class="field-hint">${esc(ch.handle)} · ${chVids.length} ${esc(t('channelVideosCount'))}</div>
                <p style="font-size:var(--fs-sm);color:var(--text-secondary);margin-top:0.25rem;">${esc(pick(ch.bio))}</p>
              </div>
            </div>
            <button type="button" class="btn ${isFol ? '' : 'btn-primary'} btn-sm" data-follow-ch="${esc(ch.handle)}">${esc(t(isFol ? 'channelSubscribed' : 'channelSubscribe'))}</button>
          </div>
          <div class="video-grid">${chVids.map((v) => buildVideoCard(v, historyMap)).join('')}</div>
        `;
      } else {
        bodyContent = `<div class="ecosystem-grid">
          ${channels.map((ch) => {
            const cnt = videos.filter((v) => v.channelHandle === ch.handle).length;
            const isFol = following.includes(ch.handle);
            return `<div class="app-card">
              <div class="app-card-top">
                ${window.ShriApp.avatarHtml(ch.name, ch.avatar)}
                <div class="app-card-title-wrap">
                  <div class="app-card-title">${esc(ch.name)}</div>
                  <div class="app-card-cat">${esc(ch.handle)} · ${cnt} ${esc(t('channelVideosCount'))}</div>
                </div>
              </div>
              <p class="app-card-desc">${esc(pick(ch.bio))}</p>
              <div class="app-card-footer">
                <button type="button" class="btn btn-sm" data-open-ch="${esc(ch.handle)}">${esc(t('vidTabExplore'))}</button>
                <button type="button" class="btn btn-sm ${isFol ? '' : 'btn-primary'}" data-follow-ch="${esc(ch.handle)}">${esc(t(isFol ? 'channelSubscribed' : 'channelSubscribe'))}</button>
              </div>
            </div>`;
          }).join('')}
        </div>`;
      }
    }

    panel.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${esc(t('videosTitle'))}</h1>
          <p class="view-subtitle">${esc(t('videosSubtitle'))}</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="vidTopStudioBtn">+ ${esc(t('addVideoCta'))}</button>
      </div>

      <div class="video-subtabs" role="tablist">
        ${[
          ['explore', 'vidTabExplore'],
          ['watchlater', 'vidTabWatchLater'],
          ['playlists', 'vidTabPlaylists'],
          ['history', 'vidTabHistory'],
          ['channels', 'vidTabChannels']
        ].map(([id, key]) => `<button type="button" class="chip ${subTab === id ? 'active' : ''}" data-vid-tab="${id}">${esc(t(key))}</button>`).join('')}
      </div>

      ${bodyContent}
    `;

    // Events
    panel.querySelectorAll('[data-vid-tab]').forEach((b) => b.addEventListener('click', () => {
      subTab = b.dataset.vidTab;
      activeChannelHandle = null;
      render();
    }));
    panel.querySelectorAll('[data-vid-cat]').forEach((b) => b.addEventListener('click', () => {
      activeCategory = b.dataset.vidCat;
      render();
    }));
    panel.querySelectorAll('[data-watch-id]').forEach((card) => card.addEventListener('click', () => {
      watchId = card.dataset.watchId;
      render();
    }));
    panel.querySelectorAll('[data-open-ch]').forEach((b) => b.addEventListener('click', () => {
      activeChannelHandle = b.dataset.openCh;
      render();
    }));
    panel.querySelectorAll('[data-follow-ch]').forEach((b) => b.addEventListener('click', () => {
      const h = b.dataset.followCh;
      const cur = window.ShriDB.getPrefs().followingChannels || [];
      window.ShriDB.savePrefs({
        followingChannels: cur.includes(h) ? cur.filter((x) => x !== h) : [...cur, h]
      });
      render();
    }));
    const backCh = document.getElementById('backChannelsList');
    if (backCh) backCh.addEventListener('click', () => { activeChannelHandle = null; render(); });

    const topStudio = document.getElementById('vidTopStudioBtn');
    if (topStudio) topStudio.addEventListener('click', () => window.ShriApp.navigate('studio', { tab: 'video' }));
    const emptyStudio = document.getElementById('vidEmptyStudioBtn');
    if (emptyStudio) emptyStudio.addEventListener('click', () => window.ShriApp.navigate('studio', { tab: 'video' }));

    const clearHist = document.getElementById('clearVidHistoryBtn');
    if (clearHist) clearHist.addEventListener('click', async () => {
      await window.ShriDB.clearStore('history');
      render();
    });

    const newPlForm = document.getElementById('newPlaylistForm');
    if (newPlForm) newPlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('newPlaylistName').value.trim();
      if (!name) return;
      await window.ShriDB.put('playlists', {
        id: window.ShriDB.uid('pl'),
        name,
        videoIds: [],
        isDemo: false,
        createdAt: new Date().toISOString()
      });
      render();
    });
    panel.querySelectorAll('[data-del-pl]').forEach((b) => b.addEventListener('click', async () => {
      await window.ShriDB.remove('playlists', b.dataset.delPl);
      render();
    }));
  }

  return { render, onLeave };
})();
