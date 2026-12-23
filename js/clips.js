/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriClips = (() => {
  const SPEED_STEPS = [1, 1.25, 1.5, 2, 0.75];
  let muted = true;
  let speedIdx = 0;
  let clipsList = [];
  let players = new Map(); // clipId -> canvasPlayer
  let blobUrls = [];
  let observer = null;
  let keyHandler = null;
  let activeIndex = 0;

  function onLeave() {
    players.forEach((p) => p.destroy());
    players.clear();
    blobUrls.forEach((u) => URL.revokeObjectURL(u));
    blobUrls = [];
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
  }

  function linkifyCaption(text) {
    const esc = window.ShriApp.esc;
    return esc(text).replace(/(#[\p{L}\p{N}_]+)/gu, (tag) =>
      `<button type="button" class="hashtag-link" data-clip-tag="${esc(tag)}">${esc(tag)}</button>`
    );
  }

  async function openClipComments(clip) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const all = (await window.ShriDB.getAll('comments'))
      .filter((c) => c.targetType === 'clip' && c.targetId === clip.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const bodyHtml = `
      <div class="comments-section">
        <form id="clipCmtForm" style="display:flex;gap:0.5rem;">
          <input class="input" id="clipCmtInput" placeholder="${esc(t('commentPlaceholder'))}" required>
          <button type="submit" class="btn btn-primary btn-sm">${esc(t('postComment'))}</button>
        </form>
        ${all.length ? all.map((c) => `
          <div class="comment-item">
            <strong style="font-size:var(--fs-sm);">${esc(c.authorName)} <span class="field-hint">${esc(c.authorHandle)} · ${esc(window.ShriI18n.formatRelative(c.createdAt))}</span></strong>
            <div style="font-size:var(--fs-sm);">${esc(pick(c.text))}</div>
          </div>
        `).join('') : `<p class="field-hint">${esc(t('searchNoResults'))}</p>`}
      </div>`;

    window.ShriApp.openModal({
      title: `${t('clipCommentDrawer')} (${all.length})`,
      bodyHtml,
      onMount: (bodyEl) => {
        bodyEl.querySelector('#clipCmtForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const val = bodyEl.querySelector('#clipCmtInput').value.trim();
          if (!val) return;
          const p = window.ShriDB.getPrefs().profile;
          await window.ShriDB.put('comments', {
            id: window.ShriDB.uid('cmt'),
            targetType: 'clip',
            targetId: clip.id,
            parentId: null,
            authorName: p.name,
            authorHandle: p.handle,
            text: val,
            isDemo: false,
            createdAt: new Date().toISOString()
          });
          openClipComments(clip);
        });
      }
    });
  }

  function scrollToClip(index) {
    const scroller = document.getElementById('clipsScroller');
    if (!scroller || !clipsList.length) return;
    const clamped = Math.max(0, Math.min(clipsList.length - 1, index));
    activeIndex = clamped;
    scroller.scrollTo({ top: clamped * scroller.clientHeight, behavior: 'smooth' });
  }

  async function render(opts = {}) {
    onLeave();
    const panel = document.getElementById('view-clips');
    if (!panel) return;
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const currentSpeed = SPEED_STEPS[speedIdx];

    clipsList = (await window.ShriDB.getAll('clips'))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!clipsList.length) {
      panel.innerHTML = `
        <div class="empty-state" style="margin:2rem auto;max-width:520px;">
          <h3>${esc(t('clipEmpty'))}</h3>
          <button type="button" class="btn btn-primary btn-sm" id="clipEmptyAddBtn">+ ${esc(t('clipAddBtn'))}</button>
        </div>`;
      document.getElementById('clipEmptyAddBtn').addEventListener('click', () => window.ShriApp.navigate('studio', { tab: 'clip' }));
      return;
    }

    const likedSet = new Set(prefs.likedClips || []);
    const savedSet = new Set(prefs.bookmarkedClips || []);
    const allComments = await window.ShriDB.getAll('comments');

    // Prepare media sources
    const slidesHtml = [];
    const blobLookup = {};
    for (const c of clipsList) {
      let src = c.mediaUrl || '';
      if (!src && c.blobId) {
        const u = await window.ShriAdapter.getMediaBlobUrl(c.blobId);
        if (u) {
          blobUrls.push(u);
          src = u;
        }
      }
      blobLookup[c.id] = src;

      const isLiked = likedSet.has(c.id);
      const isSaved = savedSet.has(c.id);
      const cmtCount = allComments.filter((cm) => cm.targetType === 'clip' && cm.targetId === c.id).length;

      slidesHtml.push(`
        <article class="clip-slide" data-clip-id="${esc(c.id)}" data-clip-index="${slidesHtml.length}">
          ${src
            ? `<video class="clip-media" src="${esc(src)}" playsinline ${prefs.autoLoopClips !== false ? 'loop' : ''} ${muted ? 'muted' : ''}></video>`
            : `<canvas class="clip-media" width="540" height="960" data-clip-canvas="${esc(c.id)}"></canvas>`}
          <div class="clip-gradient-scrim"></div>
          <div class="clip-pause-indicator">${window.ShriApp.ICONS.play}</div>

          <div class="clip-action-rail">
            <button type="button" class="clip-rail-btn ${isLiked ? 'active' : ''}" data-clip-like="${esc(c.id)}" aria-label="${esc(t('like'))}">
              <span class="clip-rail-circle">${window.ShriApp.ICONS.heart}</span>
              <span>${(c.likes || 0) + (isLiked ? 1 : 0)}</span>
            </button>
            <button type="button" class="clip-rail-btn" data-clip-cmt="${esc(c.id)}" aria-label="${esc(t('clipComments'))}">
              <span class="clip-rail-circle">${window.ShriApp.ICONS.comment}</span>
              <span>${cmtCount}</span>
            </button>
            <button type="button" class="clip-rail-btn ${isSaved ? 'active' : ''}" data-clip-save="${esc(c.id)}" aria-label="${esc(t('clipBookmark'))}">
              <span class="clip-rail-circle">${window.ShriApp.ICONS.bookmark}</span>
              <span>${esc(t(isSaved ? 'clipSaved' : 'clipBookmark'))}</span>
            </button>
            <button type="button" class="clip-rail-btn" data-clip-mute="1" aria-label="${esc(t(muted ? 'clipUnmute' : 'clipMute'))}">
              <span class="clip-rail-circle">${muted ? window.ShriApp.ICONS.volumeOff : window.ShriApp.ICONS.volumeOn}</span>
              <span>${esc(t(muted ? 'clipUnmute' : 'clipMute'))}</span>
            </button>
            <button type="button" class="clip-rail-btn" data-clip-speed="1" aria-label="${esc(t('clipSpeed'))}">
              <span class="clip-rail-circle" style="font-size:0.78rem;font-weight:700;">${currentSpeed}x</span>
              <span>${esc(t('clipSpeed'))}</span>
            </button>
            <button type="button" class="clip-rail-btn" data-clip-share="${esc(c.id)}" aria-label="${esc(t('clipShareCard'))}">
              <span class="clip-rail-circle">${window.ShriApp.ICONS.share}</span>
              <span>${esc(t('clipShareCard'))}</span>
            </button>
          </div>

          <div class="clip-overlay-info">
            <div class="clip-creator-row">
              ${window.ShriApp.avatarHtml(c.channelName, c.channelHandle === '@shri_informatics' ? './favicon.svg' : '', 'avatar-sm')}
              <span class="clip-handle">${esc(c.channelHandle)}</span>
            </div>
            <div class="clip-caption" title="${esc(t('clipExpandedHint'))}">${linkifyCaption(pick(c.caption))}</div>
          </div>

          <div class="clip-scrubber" data-clip-scrub="${esc(c.id)}">
            <div class="clip-scrubber-fill" id="clipFill-${esc(c.id)}"></div>
          </div>
        </article>
      `);
    }

    panel.innerHTML = `
      <div class="clips-shell">
        <div class="clips-toolbar">
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <h1 style="font-size:var(--fs-lg);">${esc(t('clipsTitle'))}</h1>
            <span class="badge">${esc(t('clipSwipeHint'))}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="clipsAddStudioBtn">+ ${esc(t('clipAddBtn'))}</button>
        </div>

        <div class="clips-scroller" id="clipsScroller">
          ${slidesHtml.join('')}
        </div>

        <div class="clips-nav-arrows">
          <button type="button" class="btn btn-icon" id="clipPrevBtn" title="${esc(t('clipPrev'))}" aria-label="${esc(t('clipPrev'))}">↑</button>
          <button type="button" class="btn btn-icon" id="clipNextBtn" title="${esc(t('clipNext'))}" aria-label="${esc(t('clipNext'))}">↓</button>
        </div>
      </div>
    `;

    document.getElementById('clipsAddStudioBtn').addEventListener('click', () => window.ShriApp.navigate('studio', { tab: 'clip' }));
    document.getElementById('clipPrevBtn').addEventListener('click', () => scrollToClip(activeIndex - 1));
    document.getElementById('clipNextBtn').addEventListener('click', () => scrollToClip(activeIndex + 1));

    // Initialize canvas players & video controls
    clipsList.forEach((c) => {
      const slide = panel.querySelector(`[data-clip-id="${c.id}"]`);
      const fill = document.getElementById(`clipFill-${c.id}`);
      const videoEl = slide.querySelector('video');
      const canvasEl = slide.querySelector('canvas');

      if (canvasEl) {
        const cp = window.ShriDemo.createCanvasPlayer(canvasEl, {
          title: '',
          symbol: c.symbol || 'श्री',
          palette: c.palette || ['#D84315', '#5D1032'],
          durationSec: c.durationSec || 18,
          speed: currentSpeed,
          loop: prefs.autoLoopClips !== false,
          onTimeUpdate: (cur, dur) => {
            if (fill) fill.style.width = `${(cur / Math.max(1, dur)) * 100}%`;
          }
        });
        players.set(c.id, cp);
      } else if (videoEl) {
        videoEl.playbackRate = currentSpeed;
        videoEl.addEventListener('timeupdate', () => {
          if (fill && videoEl.duration) {
            fill.style.width = `${(videoEl.currentTime / videoEl.duration) * 100}%`;
          }
        });
      }

      // Tap-to-pause/play on media area
      slide.addEventListener('click', (e) => {
        if (e.target.closest('.clip-action-rail, .clip-caption, .clip-scrubber, button')) return;
        if (videoEl) {
          if (videoEl.paused) {
            videoEl.play().catch(() => {});
            slide.classList.remove('paused');
          } else {
            videoEl.pause();
            slide.classList.add('paused');
          }
        } else if (players.has(c.id)) {
          const isNowPlaying = players.get(c.id).toggle();
          slide.classList.toggle('paused', !isNowPlaying);
        }
      });

      // Expandable caption
      slide.querySelector('.clip-caption').addEventListener('click', (e) => {
        if (e.target.closest('[data-clip-tag]')) return;
        e.currentTarget.classList.toggle('expanded');
      });

      // Hashtag jump to Microblog filtered by tag
      slide.querySelectorAll('[data-clip-tag]').forEach((tagBtn) => {
        tagBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ShriApp.navigate('microblog', { tag: tagBtn.dataset.clipTag });
        });
      });

      // Scrubber seek
      slide.querySelector('[data-clip-scrub]').addEventListener('click', (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (videoEl && videoEl.duration) {
          videoEl.currentTime = frac * videoEl.duration;
        } else if (players.has(c.id)) {
          const p = players.get(c.id);
          p.seek(frac * p.getDuration());
        }
      });
    });

    // Rail Actions
    panel.querySelectorAll('[data-clip-like]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clipLike;
        const cur = window.ShriDB.getPrefs().likedClips || [];
        const has = cur.includes(id);
        window.ShriDB.savePrefs({ likedClips: has ? cur.filter((x) => x !== id) : [...cur, id] });
        btn.classList.toggle('active', !has);
        const clip = clipsList.find((x) => x.id === id);
        btn.querySelector('span:last-child').textContent = (clip?.likes || 0) + (!has ? 1 : 0);
      });
    });

    panel.querySelectorAll('[data-clip-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clipSave;
        const cur = window.ShriDB.getPrefs().bookmarkedClips || [];
        const has = cur.includes(id);
        window.ShriDB.savePrefs({ bookmarkedClips: has ? cur.filter((x) => x !== id) : [...cur, id] });
        btn.classList.toggle('active', !has);
        btn.querySelector('span:last-child').textContent = t(!has ? 'clipSaved' : 'clipBookmark');
      });
    });

    panel.querySelectorAll('[data-clip-cmt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clip = clipsList.find((x) => x.id === btn.dataset.clipCmt);
        if (clip) openClipComments(clip);
      });
    });

    panel.querySelectorAll('[data-clip-mute]').forEach((btn) => {
      btn.addEventListener('click', () => {
        muted = !muted;
        panel.querySelectorAll('video').forEach((v) => { v.muted = muted; });
        panel.querySelectorAll('[data-clip-mute]').forEach((b) => {
          b.querySelector('.clip-rail-circle').innerHTML = muted ? window.ShriApp.ICONS.volumeOff : window.ShriApp.ICONS.volumeOn;
          b.querySelector('span:last-child').textContent = t(muted ? 'clipUnmute' : 'clipMute');
        });
      });
    });

    panel.querySelectorAll('[data-clip-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
        const sp = SPEED_STEPS[speedIdx];
        panel.querySelectorAll('video').forEach((v) => { v.playbackRate = sp; });
        players.forEach((p) => p.setSpeed(sp));
        panel.querySelectorAll('[data-clip-speed]').forEach((b) => {
          b.querySelector('.clip-rail-circle').textContent = `${sp}x`;
        });
      });
    });

    panel.querySelectorAll('[data-clip-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clip = clipsList.find((x) => x.id === btn.dataset.clipShare);
        if (!clip) return;
        window.ShriApp.generateShareCardPng({
          author: clip.channelName,
          handle: clip.channelHandle,
          body: pick(clip.caption),
          subtitle: t('clipsTitle'),
          filename: `shri-clip-${clip.id}.png`
        });
      });
    });

    // IntersectionObserver auto-plays only the visible vertical clip
    const scroller = document.getElementById('clipsScroller');
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const slide = entry.target;
        const cid = slide.dataset.clipId;
        const vEl = slide.querySelector('video');
        const cp = players.get(cid);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          activeIndex = Number(slide.dataset.clipIndex) || 0;
          if (vEl && !slide.classList.contains('paused')) vEl.play().catch(() => {});
          if (cp && !slide.classList.contains('paused')) cp.play();
        } else {
          if (vEl) vEl.pause();
          if (cp) cp.pause();
        }
      });
    }, { root: scroller, threshold: [0.6] });

    panel.querySelectorAll('.clip-slide').forEach((sl) => observer.observe(sl));

    // Focus requested clip if navigated from global search
    if (opts.focusClipId) {
      const idx = clipsList.findIndex((c) => c.id === opts.focusClipId);
      if (idx >= 0) setTimeout(() => scrollToClip(idx), 80);
    }

    // Keyboard Up/Down arrow navigation (tablet / desktop)
    keyHandler = (e) => {
      if (window.ShriApp.getCurrentRoute() !== 'clips') return;
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToClip(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToClip(activeIndex - 1);
      }
    };
    document.addEventListener('keydown', keyHandler);
  }

  return { render, onLeave };
})();
