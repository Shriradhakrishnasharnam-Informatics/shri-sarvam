/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/**
 * Phase 3 Ready Storage & Community Feed Adapter
 * ----------------------------------------------
 * Abstracts all read, write, sync, and community feed ingestion operations.
 * Default mode operates 100% locally via IndexedDB (`SRK_Sarvam_DB`) and
 * portable public JSON community feeds (`shri-feed.json`).
 *
 * Future opt-in Phase 3 integrations (e.g., self-hosted encrypted cloud sync,
 * distributed relay endpoints, or custom REST/GraphQL adapters) can register
 * a remote transport using `configureRemoteTransport(hooks)` without changing
 * any UI module.
 */
class StorageAndFeedAdapter {
  constructor(db) {
    this.db = db;
    this.mode = 'local-indexeddb+json-feeds';
    this.remoteHooks = null;
  }

  /**
   * Optional Phase 3 extension hook for opt-in user-owned sync backends.
   * Expected shape:
   *   { pushRecord(store, record), pullStore(store), syncFeeds(feeds) }
   */
  configureRemoteTransport(hooks) {
    this.remoteHooks = hooks || null;
    this.mode = hooks ? 'hybrid-local+remote-sync' : 'local-indexeddb+json-feeds';
  }

  getMode() {
    return this.mode;
  }

  async list(storeName) {
    return this.db.getAll(storeName);
  }

  async getById(storeName, id) {
    return this.db.get(storeName, id);
  }

  async upsert(storeName, record) {
    const saved = await this.db.put(storeName, record);
    if (this.remoteHooks && typeof this.remoteHooks.pushRecord === 'function') {
      try { await this.remoteHooks.pushRecord(storeName, saved); } catch (_) {}
    }
    return saved;
  }

  async remove(storeName, id) {
    await this.db.remove(storeName, id);
    if (this.remoteHooks && typeof this.remoteHooks.deleteRecord === 'function') {
      try { await this.remoteHooks.deleteRecord(storeName, id); } catch (_) {}
    }
  }

  async saveMediaBlob(id, blob, meta = {}) {
    return this.db.put('mediaBlobs', { id, blob, meta, updatedAt: Date.now() });
  }

  async getMediaBlobUrl(id) {
    const rec = await this.db.get('mediaBlobs', id);
    if (!rec || !rec.blob) return null;
    return URL.createObjectURL(rec.blob);
  }

  async removeMediaBlob(id) {
    return this.db.remove('mediaBlobs', id);
  }

  /**
   * Fetches and validates a public portable `shri-feed.json` document and
   * caches its channels, videos, short clips, and microblog posts locally.
   */
  async subscribeFeed(feedUrl) {
    const cleanUrl = String(feedUrl || '').trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      throw new Error('Invalid feed URL');
    }
    const res = await fetch(cleanUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    if (!payload || typeof payload !== 'object') {
      throw new Error('Malformed feed JSON');
    }

    const feedId = `feed_${btoa(unescape(encodeURIComponent(cleanUrl))).replace(/[^a-zA-Z0-9]/g, '').slice(0, 18)}`;
    const feedRecord = {
      id: feedId,
      url: cleanUrl,
      title: payload.channel?.name || payload.title || cleanUrl,
      handle: payload.channel?.handle || '@community',
      description: payload.channel?.bio || payload.description || '',
      fetchedAt: new Date().toISOString(),
      counts: {
        videos: Array.isArray(payload.videos) ? payload.videos.length : 0,
        clips: Array.isArray(payload.clips) ? payload.clips.length : 0,
        posts: Array.isArray(payload.posts) ? payload.posts.length : 0
      }
    };

    await this.db.put('feeds', feedRecord);
    await this._ingestFeedPayload(feedId, payload);
    return feedRecord;
  }

  async refreshFeed(feedId) {
    const existing = await this.db.get('feeds', feedId);
    if (!existing) throw new Error('Feed not found');
    return this.subscribeFeed(existing.url);
  }

  async removeFeed(feedId) {
    await this.db.remove('feeds', feedId);
    for (const store of ['videos', 'clips', 'posts']) {
      const all = await this.db.getAll(store);
      for (const item of all) {
        if (item.sourceFeedId === feedId) {
          await this.db.remove(store, item.id);
        }
      }
    }
  }

  async _ingestFeedPayload(feedId, payload) {
    if (payload.channel && payload.channel.handle) {
      await this.db.put('channels', {
        id: payload.channel.handle,
        name: payload.channel.name || payload.channel.handle,
        handle: payload.channel.handle,
        bio: payload.channel.bio || '',
        avatar: payload.channel.avatar || '',
        sourceFeedId: feedId
      });
    }

    if (Array.isArray(payload.videos)) {
      const vids = payload.videos.map((v, idx) => ({
        ...v,
        id: v.id ? `${feedId}_${v.id}` : `${feedId}_v${idx}`,
        sourceFeedId: feedId,
        isLocal: false,
        isDemo: false,
        createdAt: v.createdAt || new Date().toISOString()
      }));
      await this.db.bulkPut('videos', vids);
    }

    if (Array.isArray(payload.clips)) {
      const clips = payload.clips.map((c, idx) => ({
        ...c,
        id: c.id ? `${feedId}_${c.id}` : `${feedId}_c${idx}`,
        sourceFeedId: feedId,
        isLocal: false,
        isDemo: false,
        createdAt: c.createdAt || new Date().toISOString()
      }));
      await this.db.bulkPut('clips', clips);
    }

    if (Array.isArray(payload.posts)) {
      const posts = payload.posts.map((p, idx) => ({
        ...p,
        id: p.id ? `${feedId}_${p.id}` : `${feedId}_p${idx}`,
        sourceFeedId: feedId,
        isLocal: false,
        isDemo: false,
        createdAt: p.createdAt || new Date().toISOString()
      }));
      await this.db.bulkPut('posts', posts);
    }
  }

  /**
   * Builds a clean portable `shri-feed.json` payload containing the user's
   * locally authored channel items for zero-server GitHub Pages hosting.
   */
  async buildPortableChannelFeed() {
    const prefs = this.db.getPrefs();
    const [videos, clips, posts] = await Promise.all([
      this.db.getAll('videos'),
      this.db.getAll('clips'),
      this.db.getAll('posts')
    ]);

    const sanitize = (item) => {
      const copy = { ...item };
      delete copy.blobId;
      return copy;
    };

    return {
      schema: 'shri-sarvam-feed/v1',
      generatedAt: new Date().toISOString(),
      generator: 'Shri Sarvam (GNU AGPLv3)',
      channel: {
        name: prefs.profile.name,
        handle: prefs.profile.handle,
        bio: prefs.profile.bio,
        avatar: prefs.profile.avatar || ''
      },
      videos: videos.filter((v) => v.isLocal && !v.isDemo).map(sanitize),
      clips: clips.filter((c) => c.isLocal && !c.isDemo).map(sanitize),
      posts: posts.filter((p) => p.isLocal && !p.isDemo).map(sanitize)
    };
  }

  /**
   * Full workspace backup snapshot (optionally encrypted via Web Crypto AES-256-GCM).
   */
  async exportFullArchive() {
    const data = {};
    for (const store of this.db.STORES) {
      if (store === 'mediaBlobs') continue; // blobs kept outside JSON to prevent size blowup
      data[store] = await this.db.getAll(store);
    }
    return {
      schema: 'shri-sarvam-archive/v1',
      exportedAt: new Date().toISOString(),
      app: 'Shri Sarvam',
      lang: window.ShriI18n.getLang(),
      prefs: this.db.getPrefs(),
      stores: data
    };
  }

  async importFullArchive(archive) {
    if (!archive || archive.schema !== 'shri-sarvam-archive/v1' || !archive.stores) {
      throw new Error('Invalid Shri Sarvam archive');
    }
    for (const store of this.db.STORES) {
      if (store === 'mediaBlobs') continue;
      if (Array.isArray(archive.stores[store])) {
        await this.db.clearStore(store);
        await this.db.bulkPut(store, archive.stores[store]);
      }
    }
    if (archive.prefs) {
      this.db.savePrefs(archive.prefs);
    }
    if (archive.lang) {
      window.ShriI18n.setLang(archive.lang);
    }
  }
}

window.ShriAdapter = new StorageAndFeedAdapter(window.ShriDB);
