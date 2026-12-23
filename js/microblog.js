/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriMicroblog = (() => {
  const MAX_CHARS = 500;
  let activeTab = 'latest'; // latest | following | bookmarks | tag
  let activeTag = '';
  let composerImage = '';
  let showPollBuilder = false;
  let showLinkBuilder = false;
  let pollOptionCount = 2;
  const openThreads = new Set();

  function extractTags(text) {
    const matches = String(text || '').match(/#[\p{L}\p{N}_]+/gu) || [];
    return [...new Set(matches)];
  }

  function linkifyPostText(text) {
    const esc = window.ShriApp.esc;
    return esc(text).replace(/(#[\p{L}\p{N}_]+)/gu, (tag) =>
      `<button type="button" class="hashtag-link" data-mb-tag="${esc(tag)}">${esc(tag)}</button>`
    );
  }

  // Client-side image compression via HTML5 <canvas>
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderPostCard(post, commentsByPost, prefs) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const isLiked = (prefs.likedPosts || []).includes(post.id);
    const isReposted = (prefs.repostedPosts || []).includes(post.id);
    const isBookmarked = (prefs.bookmarkedPosts || []).includes(post.id);
    const postText = pick(post.text);
    const replies = commentsByPost[post.id] || [];
    const votedIdx = prefs.pollVotes?.[post.id];
    const hasVoted = typeof votedIdx === 'number';
    const threadOpen = openThreads.has(post.id);

    let pollHtml = '';
    if (post.poll && Array.isArray(post.poll.options) && post.poll.options.length >= 2) {
      const totalVotes = post.poll.options.reduce((sum, opt, idx) =>
        sum + (Number(opt.votes) || 0) + (votedIdx === idx ? 1 : 0), 0);
      pollHtml = `
        <div class="post-poll">
          ${post.poll.question ? `<strong style="font-size:var(--fs-sm);">${esc(pick(post.poll.question))}</strong>` : ''}
          ${post.poll.options.map((opt, idx) => {
            const count = (Number(opt.votes) || 0) + (votedIdx === idx ? 1 : 0);
            const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
            return `<button type="button" class="poll-option-btn ${votedIdx === idx ? 'voted' : ''}" data-poll-post="${esc(post.id)}" data-poll-idx="${idx}">
              ${hasVoted ? `<div class="poll-bar-fill" style="width:${pct}%"></div>` : ''}
              <span>${esc(pick(opt.label))}${votedIdx === idx ? ' ✓' : ''}</span>
              <span>${hasVoted ? `${pct}%` : ''}</span>
            </button>`;
          }).join('')}
          <span class="field-hint">${totalVotes} ${esc(t('mbVotes'))} · ${esc(t('mbPollHint'))}</span>
        </div>`;
    }

    const linkHtml = post.linkPreview && post.linkPreview.url ? `
      <a class="post-link-preview" href="${esc(post.linkPreview.url)}" target="_blank" rel="noopener noreferrer">
        <strong style="font-size:var(--fs-sm);">${esc(post.linkPreview.title || post.linkPreview.url)}</strong>
        ${post.linkPreview.description ? `<span class="field-hint">${esc(post.linkPreview.description)}</span>` : ''}
        <span class="field-hint" style="color:var(--brand-primary);">${esc(post.linkPreview.url)}</span>
      </a>` : '';

    const quoteHtml = post.quotedPost ? `
      <div class="post-quote-box">
        <span class="field-hint"><strong>${esc(post.quotedPost.channelName)}</strong> ${esc(post.quotedPost.channelHandle)}</span>
        <div>${esc(pick(post.quotedPost.text))}</div>
      </div>` : '';

    const roots = replies.filter((r) => !r.parentId);
    const byParent = {};
    replies.filter((r) => r.parentId).forEach((r) => {
      if (!byParent[r.parentId]) byParent[r.parentId] = [];
      byParent[r.parentId].push(r);
    });

    const threadHtml = threadOpen ? `
      <div class="post-thread">
        <form data-reply-form="${esc(post.id)}" style="display:flex;gap:0.45rem;">
          <input type="text" class="input" placeholder="${esc(t('mbReplyPlaceholder'))}" required>
          <button type="submit" class="btn btn-primary btn-sm">${esc(t('reply'))}</button>
        </form>
        ${roots.map((r) => `
          <div class="comment-item">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
              <strong style="font-size:var(--fs-xs);">${esc(r.authorName)} <span class="field-hint">${esc(r.authorHandle)}</span></strong>
              <span class="field-hint">${esc(window.ShriI18n.formatRelative(r.createdAt))}</span>
            </div>
            <div style="font-size:var(--fs-sm);">${esc(pick(r.text))}</div>
            <div><button type="button" class="post-action-btn" data-subreply-btn="${esc(r.id)}" data-post-id="${esc(post.id)}">${esc(t('reply'))}</button></div>
            <div class="comment-replies" id="mbSub-${esc(r.id)}">
              ${(byParent[r.id] || []).map((sr) => `
                <div class="comment-item" style="background:var(--bg-surface);">
                  <strong style="font-size:var(--fs-xs);">${esc(sr.authorName)} <span class="field-hint">${esc(sr.authorHandle)} · ${esc(window.ShriI18n.formatRelative(sr.createdAt))}</span></strong>
                  <div style="font-size:var(--fs-sm);">${esc(pick(sr.text))}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>` : '';

    return `
      <article class="post-card" id="postCard-${esc(post.id)}">
        ${isReposted ? `<div class="post-repost-banner">${window.ShriApp.ICONS.repost} ${esc(t('mbReposted'))}</div>` : ''}
        <div class="post-header">
          ${window.ShriApp.avatarHtml(post.channelName, post.channelHandle === '@shri_informatics' ? './favicon.svg' : '')}
          <div class="post-author-wrap">
            <div class="post-author-name">${esc(post.channelName)}</div>
            <div class="post-author-meta">${esc(post.channelHandle)} · ${esc(window.ShriI18n.formatRelative(post.createdAt))}</div>
          </div>
          ${post.isLocal && !post.isDemo ? `<button type="button" class="btn btn-ghost btn-icon" data-del-post="${esc(post.id)}" title="${esc(t('mbDelete'))}" aria-label="${esc(t('mbDelete'))}">${window.ShriApp.ICONS.trash}</button>` : ''}
        </div>
        <div class="post-body">${linkifyPostText(postText)}</div>
        ${post.image ? `<img class="post-image" src="${esc(post.image)}" alt="" loading="lazy">` : ''}
        ${linkHtml}
        ${pollHtml}
        ${quoteHtml}
        <div class="post-actions">
          <button type="button" class="post-action-btn ${threadOpen ? 'active' : ''}" data-thread-toggle="${esc(post.id)}">
            ${window.ShriApp.ICONS.comment} <span>${replies.length}</span>
          </button>
          <button type="button" class="post-action-btn ${isReposted ? 'active' : ''}" data-repost-post="${esc(post.id)}">
            ${window.ShriApp.ICONS.repost} <span>${(post.reposts || 0) + (isReposted ? 1 : 0)}</span>
          </button>
          <button type="button" class="post-action-btn" data-quote-post="${esc(post.id)}">
            ${window.ShriApp.ICONS.quote} <span class="hide-xs">${esc(t('mbQuote'))}</span>
          </button>
          <button type="button" class="post-action-btn ${isLiked ? 'active' : ''}" data-like-post="${esc(post.id)}">
            ${window.ShriApp.ICONS.heart} <span>${(post.likes || 0) + (isLiked ? 1 : 0)}</span>
          </button>
          <button type="button" class="post-action-btn ${isBookmarked ? 'active' : ''}" data-bm-post="${esc(post.id)}" title="${esc(t(isBookmarked ? 'mbBookmarked' : 'mbBookmark'))}">
            ${window.ShriApp.ICONS.bookmark}
          </button>
          <button type="button" class="post-action-btn" data-copy-post="${esc(post.id)}" title="${esc(t('mbCopy'))}">
            ${window.ShriApp.ICONS.copy}
          </button>
          <button type="button" class="post-action-btn" data-card-post="${esc(post.id)}">
            ${window.ShriApp.ICONS.share} <span>${esc(t('mbShareCard'))}</span>
          </button>
        </div>
        ${threadHtml}
      </article>`;
  }

  function openQuoteModal(post) {
    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;

    window.ShriApp.openModal({
      title: t('mbQuoteTitle'),
      bodyHtml: `
        <div class="field" style="margin-bottom:0.85rem;">
          <textarea class="textarea" id="quoteCommentInput" maxlength="${MAX_CHARS}" placeholder="${esc(t('mbQuotePlaceholder'))}" required></textarea>
        </div>
        <div class="post-quote-box">
          <span class="field-hint"><strong>${esc(post.channelName)}</strong> ${esc(post.channelHandle)}</span>
          <div>${esc(pick(post.text))}</div>
        </div>`,
      footerHtml: `
        <button type="button" class="btn btn-sm" id="quoteCancelBtn">${esc(t('cancelBtn'))}</button>
        <button type="button" class="btn btn-primary btn-sm" id="quotePublishBtn">${esc(t('mbPublish'))}</button>`,
      onMount: (bodyEl, footerEl) => {
        footerEl.querySelector('#quoteCancelBtn').addEventListener('click', window.ShriApp.closeModal);
        footerEl.querySelector('#quotePublishBtn').addEventListener('click', async () => {
          const val = bodyEl.querySelector('#quoteCommentInput').value.trim();
          if (!val) return;
          const p = window.ShriDB.getPrefs().profile;
          await window.ShriAdapter.upsert('posts', {
            id: window.ShriDB.uid('post'),
            channelName: p.name,
            channelHandle: p.handle,
            text: val,
            tags: extractTags(val),
            likes: 0,
            reposts: 0,
            quotedPost: {
              id: post.id,
              channelName: post.channelName,
              channelHandle: post.channelHandle,
              text: pick(post.text)
            },
            isLocal: true,
            isDemo: false,
            createdAt: new Date().toISOString()
          });
          window.ShriApp.closeModal();
          render();
        });
      }
    });
  }

  async function render(opts = {}) {
    const panel = document.getElementById('view-microblog');
    if (!panel) return;
    if (opts.tag) {
      activeTag = opts.tag;
      activeTab = 'tag';
    }
    if (opts.highlightPostId) {
      openThreads.add(opts.highlightPostId);
    }

    const t = window.ShriI18n.t;
    const pick = window.ShriI18n.pick;
    const esc = window.ShriApp.esc;
    const prefs = window.ShriDB.getPrefs();
    const [posts, allComments, channels] = await Promise.all([
      window.ShriDB.getAll('posts'),
      window.ShriDB.getAll('comments'),
      window.ShriDB.getAll('channels')
    ]);

    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const commentsByPost = {};
    allComments.filter((c) => c.targetType === 'post').forEach((c) => {
      if (!commentsByPost[c.targetId]) commentsByPost[c.targetId] = [];
      commentsByPost[c.targetId].push(c);
    });

    // Trending Hashtags (pure count, zero algorithmic boosting)
    const tagCounts = {};
    posts.forEach((p) => {
      const tags = (p.tags && p.tags.length) ? p.tags : extractTags(pick(p.text));
      tags.forEach((tg) => {
        const key = tg.trim();
        if (key) tagCounts[key] = (tagCounts[key] || 0) + 1;
      });
    });
    const trendingTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

    // Filter posts strictly chronologically by tab
    const following = new Set(prefs.followingChannels || []);
    const bookmarked = new Set(prefs.bookmarkedPosts || []);
    const filteredPosts = posts.filter((p) => {
      if (activeTab === 'following') return following.has(p.channelHandle) || p.channelHandle === prefs.profile.handle;
      if (activeTab === 'bookmarks') return bookmarked.has(p.id);
      if (activeTab === 'tag' && activeTag) {
        const txt = pick(p.text).toLowerCase();
        const tags = (p.tags || []).map((x) => x.toLowerCase());
        return tags.includes(activeTag.toLowerCase()) || txt.includes(activeTag.toLowerCase());
      }
      return true;
    });

    panel.innerHTML = `
      <div class="view-header">
        <div>
          <h1>${esc(t('microTitle'))}</h1>
          <p class="view-subtitle">${esc(t('microSubtitle'))}</p>
        </div>
      </div>

      <div class="microblog-layout">
        <div>
          <!-- Rich Micro-Post Composer -->
          <div class="composer-card">
            <div class="composer-row">
              ${window.ShriApp.avatarHtml(prefs.profile.name, prefs.profile.avatar)}
              <textarea class="textarea" id="mbComposerText" maxlength="${MAX_CHARS}" placeholder="${esc(t('mbComposerPlaceholder'))}"></textarea>
            </div>

            ${composerImage ? `
              <div class="composer-img-preview">
                <img src="${composerImage}" alt="">
                <button type="button" class="btn btn-sm btn-danger" id="mbRemoveImgBtn" style="position:absolute;top:8px;right:8px;">${esc(t('mbRemove'))}</button>
              </div>` : ''}

            ${showLinkBuilder ? `
              <div class="link-builder">
                <input type="url" class="input" id="mbLinkUrl" placeholder="${esc(t('mbLinkUrl'))}">
                <input type="text" class="input" id="mbLinkTitle" placeholder="${esc(t('mbLinkTitle'))}">
                <input type="text" class="input" id="mbLinkDesc" placeholder="${esc(t('mbLinkDesc'))}">
              </div>` : ''}

            ${showPollBuilder ? `
              <div class="poll-builder">
                <input type="text" class="input" id="mbPollQ" placeholder="${esc(t('mbPollQuestion'))}">
                ${Array.from({ length: pollOptionCount }, (_, idx) => `
                  <input type="text" class="input mb-poll-opt" placeholder="${esc(t('mbPollOption'))} ${idx + 1}">
                `).join('')}
                <div style="display:flex;gap:0.4rem;">
                  ${pollOptionCount < 4 ? `<button type="button" class="btn btn-sm" id="mbAddPollOptBtn">+ ${esc(t('mbAddOption'))}</button>` : ''}
                  <button type="button" class="btn btn-sm btn-ghost" id="mbCancelPollBtn">${esc(t('mbRemove'))}</button>
                </div>
              </div>` : ''}

            <div class="composer-tools">
              <div class="composer-tool-btns">
                <label class="btn btn-sm btn-ghost" style="cursor:pointer;">
                  ${window.ShriApp.ICONS.image} ${esc(t('mbAttachImage'))}
                  <input type="file" id="mbImageInput" accept="image/*" hidden>
                </label>
                <button type="button" class="btn btn-sm btn-ghost" id="mbToggleLinkBtn">${window.ShriApp.ICONS.link} ${esc(t('mbAddLink'))}</button>
                <button type="button" class="btn btn-sm btn-ghost" id="mbTogglePollBtn">${window.ShriApp.ICONS.poll} ${esc(t('mbAddPoll'))}</button>
                <button type="button" class="btn btn-sm btn-ghost" id="mbSaveDraftBtn">${esc(t('mbSaveDraft'))}</button>
                ${prefs.postDraft ? `<button type="button" class="btn btn-sm" id="mbLoadDraftBtn">${esc(t('mbLoadDraft'))}</button>` : ''}
              </div>

              <div style="display:flex;align-items:center;gap:0.65rem;">
                <span class="char-counter" id="mbCharCount">0 / ${MAX_CHARS}</span>
                <button type="button" class="btn btn-primary btn-sm" id="mbPublishBtn">${esc(t('mbPublish'))}</button>
              </div>
            </div>
          </div>

          <!-- Timeline Tabs -->
          <div class="filter-row" role="tablist">
            <button type="button" class="chip ${activeTab === 'latest' ? 'active' : ''}" data-mb-tab="latest">${esc(t('mbTabLatest'))}</button>
            <button type="button" class="chip ${activeTab === 'following' ? 'active' : ''}" data-mb-tab="following">${esc(t('mbTabFollowing'))}</button>
            <button type="button" class="chip ${activeTab === 'bookmarks' ? 'active' : ''}" data-mb-tab="bookmarks">${esc(t('mbTabBookmarks'))}</button>
            ${activeTag ? `<button type="button" class="chip active" id="mbClearTagBtn">${esc(activeTag)} ×</button>` : ''}
          </div>

          <div class="posts-feed">
            ${filteredPosts.length
              ? filteredPosts.map((p) => renderPostCard(p, commentsByPost, prefs)).join('')
              : `<div class="empty-state"><h3>${esc(t('mbEmpty'))}</h3></div>`}
          </div>
        </div>

        <!-- Trending Tags & Creators Sidebar -->
        <aside class="trending-sidebar">
          <div class="trending-card">
            <h3>${esc(t('mbTrending'))}</h3>
            ${trendingTags.length ? trendingTags.map(([tag, cnt]) => `
              <button type="button" class="trending-tag-row" data-mb-tag="${esc(tag)}">
                <strong style="color:var(--brand-primary);font-size:var(--fs-sm);">${esc(tag)}</strong>
                <span class="badge">${cnt}</span>
              </button>
            `).join('') : `<p class="field-hint">${esc(t('mbNoTags'))}</p>`}
          </div>

          <div class="trending-card">
            <h3>${esc(t('mbWhoToFollow'))}</h3>
            ${channels.map((ch) => {
              const isFol = following.has(ch.handle);
              return `<div style="display:flex;align-items:center;gap:0.55rem;">
                ${window.ShriApp.avatarHtml(ch.name, ch.avatar, 'avatar-sm')}
                <div style="min-width:0;flex:1;">
                  <div style="font-size:var(--fs-xs);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(ch.name)}</div>
                  <div class="field-hint">${esc(ch.handle)}</div>
                </div>
                <button type="button" class="btn btn-sm ${isFol ? '' : 'btn-primary'}" data-mb-follow="${esc(ch.handle)}">${esc(t(isFol ? 'mbFollowing' : 'mbFollow'))}</button>
              </div>`;
            }).join('')}
          </div>
        </aside>
      </div>
    `;

    // Composer bindings
    const txtEl = document.getElementById('mbComposerText');
    const charEl = document.getElementById('mbCharCount');
    const updateCount = () => {
      const len = txtEl.value.length;
      charEl.textContent = `${len} / ${MAX_CHARS}`;
      charEl.classList.toggle('near', len >= 420 && len < MAX_CHARS);
      charEl.classList.toggle('over', len >= MAX_CHARS);
    };
    txtEl.addEventListener('input', updateCount);

    document.getElementById('mbImageInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        composerImage = await compressImage(file);
        window.ShriApp.toast(t('mbImageCompressed'), 'success');
        const savedVal = txtEl.value;
        await render();
        const restored = document.getElementById('mbComposerText');
        if (restored) { restored.value = savedVal; restored.dispatchEvent(new Event('input')); }
      } catch (_) {
        window.ShriApp.toast(t('errorGeneric'), 'error');
      }
    });

    const rmImg = document.getElementById('mbRemoveImgBtn');
    if (rmImg) rmImg.addEventListener('click', () => { composerImage = ''; render(); });

    document.getElementById('mbToggleLinkBtn').addEventListener('click', () => {
      const val = txtEl.value;
      showLinkBuilder = !showLinkBuilder;
      render().then(() => { const n = document.getElementById('mbComposerText'); if (n) { n.value = val; n.dispatchEvent(new Event('input')); } });
    });

    document.getElementById('mbTogglePollBtn').addEventListener('click', () => {
      const val = txtEl.value;
      showPollBuilder = !showPollBuilder;
      pollOptionCount = 2;
      render().then(() => { const n = document.getElementById('mbComposerText'); if (n) { n.value = val; n.dispatchEvent(new Event('input')); } });
    });

    const addOpt = document.getElementById('mbAddPollOptBtn');
    if (addOpt) addOpt.addEventListener('click', () => {
      const val = txtEl.value;
      pollOptionCount = Math.min(4, pollOptionCount + 1);
      render().then(() => { const n = document.getElementById('mbComposerText'); if (n) { n.value = val; n.dispatchEvent(new Event('input')); } });
    });

    const cancelPoll = document.getElementById('mbCancelPollBtn');
    if (cancelPoll) cancelPoll.addEventListener('click', () => {
      const val = txtEl.value;
      showPollBuilder = false;
      render().then(() => { const n = document.getElementById('mbComposerText'); if (n) { n.value = val; n.dispatchEvent(new Event('input')); } });
    });

    document.getElementById('mbSaveDraftBtn').addEventListener('click', () => {
      window.ShriDB.savePrefs({ postDraft: { text: txtEl.value, image: composerImage } });
      window.ShriApp.toast(t('mbDraftSaved'), 'success');
      render();
    });

    const loadDraftBtn = document.getElementById('mbLoadDraftBtn');
    if (loadDraftBtn) loadDraftBtn.addEventListener('click', () => {
      const d = window.ShriDB.getPrefs().postDraft;
      if (!d) return;
      txtEl.value = d.text || '';
      composerImage = d.image || '';
      updateCount();
      window.ShriApp.toast(t('mbDraftLoaded'));
    });

    document.getElementById('mbPublishBtn').addEventListener('click', async () => {
      const body = txtEl.value.trim();
      if (!body) return;
      const curPrefs = window.ShriDB.getPrefs();
      let linkPreview = null;
      if (showLinkBuilder) {
        const u = document.getElementById('mbLinkUrl')?.value.trim();
        if (u && /^https?:\/\//i.test(u)) {
          linkPreview = {
            url: u,
            title: document.getElementById('mbLinkTitle')?.value.trim() || u,
            description: document.getElementById('mbLinkDesc')?.value.trim() || ''
          };
        }
      }
      let poll = null;
      if (showPollBuilder) {
        const q = document.getElementById('mbPollQ')?.value.trim() || '';
        const optsArr = [...panel.querySelectorAll('.mb-poll-opt')]
          .map((inp) => inp.value.trim())
          .filter(Boolean)
          .map((label) => ({ label, votes: 0 }));
        if (optsArr.length >= 2) poll = { question: q, options: optsArr };
      }

      await window.ShriAdapter.upsert('posts', {
        id: window.ShriDB.uid('post'),
        channelName: curPrefs.profile.name,
        channelHandle: curPrefs.profile.handle,
        text: body,
        tags: extractTags(body),
        image: composerImage,
        linkPreview,
        poll,
        likes: 0,
        reposts: 0,
        isLocal: true,
        isDemo: false,
        createdAt: new Date().toISOString()
      });
      composerImage = '';
      showPollBuilder = false;
      showLinkBuilder = false;
      window.ShriDB.savePrefs({ postDraft: null });
      activeTab = 'latest';
      activeTag = '';
      render();
    });

    // Tabs & Tag filters
    panel.querySelectorAll('[data-mb-tab]').forEach((b) => b.addEventListener('click', () => {
      activeTab = b.dataset.mbTab;
      if (activeTab !== 'tag') activeTag = '';
      render();
    }));

    const clearTagBtn = document.getElementById('mbClearTagBtn');
    if (clearTagBtn) clearTagBtn.addEventListener('click', () => {
      activeTag = '';
      activeTab = 'latest';
      render();
    });

    panel.querySelectorAll('[data-mb-tag]').forEach((b) => b.addEventListener('click', () => {
      activeTag = b.dataset.mbTag;
      activeTab = 'tag';
      render();
    }));

    panel.querySelectorAll('[data-mb-follow]').forEach((b) => b.addEventListener('click', () => {
      const h = b.dataset.mbFollow;
      const cur = window.ShriDB.getPrefs().followingChannels || [];
      window.ShriDB.savePrefs({
        followingChannels: cur.includes(h) ? cur.filter((x) => x !== h) : [...cur, h]
      });
      render();
    }));

    // Post interactions
    panel.querySelectorAll('[data-poll-post]').forEach((btn) => btn.addEventListener('click', () => {
      const pid = btn.dataset.pollPost;
      const idx = Number(btn.dataset.pollIdx);
      const curVotes = { ...(window.ShriDB.getPrefs().pollVotes || {}) };
      curVotes[pid] = idx;
      window.ShriDB.savePrefs({ pollVotes: curVotes });
      render();
    }));

    panel.querySelectorAll('[data-like-post]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.likePost;
      const cur = window.ShriDB.getPrefs().likedPosts || [];
      window.ShriDB.savePrefs({ likedPosts: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
      render();
    }));

    panel.querySelectorAll('[data-repost-post]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.repostPost;
      const cur = window.ShriDB.getPrefs().repostedPosts || [];
      window.ShriDB.savePrefs({ repostedPosts: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
      render();
    }));

    panel.querySelectorAll('[data-bm-post]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.bmPost;
      const cur = window.ShriDB.getPrefs().bookmarkedPosts || [];
      window.ShriDB.savePrefs({ bookmarkedPosts: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
      render();
    }));

    panel.querySelectorAll('[data-copy-post]').forEach((btn) => btn.addEventListener('click', async () => {
      const p = posts.find((x) => x.id === btn.dataset.copyPost);
      if (!p) return;
      try {
        await navigator.clipboard.writeText(`${p.channelName} (${p.channelHandle}):\n${pick(p.text)}`);
        window.ShriApp.toast(t('mbCopied'), 'success');
      } catch (_) {}
    }));

    panel.querySelectorAll('[data-card-post]').forEach((btn) => btn.addEventListener('click', () => {
      const p = posts.find((x) => x.id === btn.dataset.cardPost);
      if (!p) return;
      window.ShriApp.generateShareCardPng({
        author: p.channelName,
        handle: p.channelHandle,
        body: pick(p.text),
        subtitle: window.ShriI18n.formatDate(p.createdAt),
        filename: `shri-post-${p.id}.png`
      });
    }));

    panel.querySelectorAll('[data-quote-post]').forEach((btn) => btn.addEventListener('click', () => {
      const p = posts.find((x) => x.id === btn.dataset.quotePost);
      if (p) openQuoteModal(p);
    }));

    panel.querySelectorAll('[data-del-post]').forEach((btn) => btn.addEventListener('click', async () => {
      await window.ShriAdapter.remove('posts', btn.dataset.delPost);
      render();
    }));

    panel.querySelectorAll('[data-thread-toggle]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.threadToggle;
      if (openThreads.has(id)) openThreads.delete(id); else openThreads.add(id);
      render();
    }));

    panel.querySelectorAll('[data-reply-form]').forEach((form) => form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = form.querySelector('input').value.trim();
      if (!val) return;
      const pid = form.dataset.replyForm;
      const p = window.ShriDB.getPrefs().profile;
      await window.ShriDB.put('comments', {
        id: window.ShriDB.uid('cmt'),
        targetType: 'post',
        targetId: pid,
        parentId: null,
        authorName: p.name,
        authorHandle: p.handle,
        text: val,
        isDemo: false,
        createdAt: new Date().toISOString()
      });
      openThreads.add(pid);
      render();
    }));

    panel.querySelectorAll('[data-subreply-btn]').forEach((btn) => btn.addEventListener('click', () => {
      const parentId = btn.dataset.subreplyBtn;
      const postId = btn.dataset.postId;
      const host = document.getElementById(`mbSub-${parentId}`);
      if (!host || host.querySelector('.inline-sub')) return;
      const f = document.createElement('form');
      f.className = 'inline-sub';
      f.style.cssText = 'display:flex;gap:0.4rem;margin-top:0.35rem;';
      f.innerHTML = `<input class="input" style="flex:1;" placeholder="${esc(t('mbReplyPlaceholder'))}" required><button class="btn btn-primary btn-sm" type="submit">${esc(t('reply'))}</button>`;
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const val = f.querySelector('input').value.trim();
        if (!val) return;
        const p = window.ShriDB.getPrefs().profile;
        await window.ShriDB.put('comments', {
          id: window.ShriDB.uid('cmt'),
          targetType: 'post',
          targetId: postId,
          parentId,
          authorName: p.name,
          authorHandle: p.handle,
          text: val,
          isDemo: false,
          createdAt: new Date().toISOString()
        });
        render();
      });
      host.prepend(f);
      f.querySelector('input').focus();
    }));

    if (opts.highlightPostId) {
      setTimeout(() => {
        const el = document.getElementById(`postCard-${opts.highlightPostId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }

  return { render };
})();
