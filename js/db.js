/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriDB = (() => {
  const DB_NAME = 'SRK_Sarvam_DB';
  const DB_VERSION = 1;
  const PREFS_KEY = 'shri_sarvam_prefs_v1';

  const STORES = [
    'meta',
    'videos',
    'clips',
    'posts',
    'comments',
    'playlists',
    'history',
    'feeds',
    'channels',
    'mediaBlobs'
  ];

  const DEFAULT_PREFS = {
    theme: 'light', // light | dark | grayscale
    fontScale: 'md', // sm | md | lg | xl
    defaultSpeed: 1,
    autoLoopClips: true,
    sidebarCollapsed: false,
    pinnedApps: ['shri-panchangam', 'shri-karyalaya', 'shri-sanganaka'],
    watchLater: [],
    likedVideos: [],
    likedClips: [],
    bookmarkedClips: [],
    likedPosts: [],
    repostedPosts: [],
    bookmarkedPosts: [],
    followingChannels: ['@shri_informatics', '@vedic_science'],
    pollVotes: {}, // { postId: optionIndex }
    demoSeeded: false,
    profile: {
      name: 'Shri Creator',
      handle: '@my_channel',
      bio: 'Sharing knowledge, study notes, and creative media on Shri Sarvam.',
      avatar: ''
    },
    postDraft: null
  };

  let dbInstance = null;

  function open() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
      };
      req.onsuccess = (event) => {
        dbInstance = event.target.result;
        dbInstance.onversionchange = () => {
          dbInstance.close();
          dbInstance = null;
        };
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
  }

  async function getAll(storeName) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function get(storeName, id) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function put(storeName, record) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function bulkPut(storeName, records) {
    if (!Array.isArray(records) || records.length === 0) return;
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      records.forEach((rec) => {
        if (rec && rec.id != null) store.put(rec);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function remove(storeName, id) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearStore(storeName) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearAll() {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES, 'readwrite');
      STORES.forEach((s) => tx.objectStore(s).clear());
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // Shared Preference Engine (localStorage)
  function getPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return structuredClone(DEFAULT_PREFS);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_PREFS),
        ...parsed,
        profile: { ...DEFAULT_PREFS.profile, ...(parsed.profile || {}) },
        pollVotes: { ...(parsed.pollVotes || {}) }
      };
    } catch (_) {
      return structuredClone(DEFAULT_PREFS);
    }
  }

  function savePrefs(partial) {
    const merged = { ...getPrefs(), ...partial };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
    } catch (_) {}
    return merged;
  }

  function resetPrefs() {
    try { localStorage.removeItem(PREFS_KEY); } catch (_) {}
    return structuredClone(DEFAULT_PREFS);
  }

  async function estimateStorage() {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        return { usage: est.usage || 0, quota: est.quota || 0 };
      } catch (_) {}
    }
    return { usage: 0, quota: 0 };
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / (1024 ** i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
  }

  function uid(prefix = 'id') {
    const rand = Math.random().toString(36).slice(2, 9);
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  return {
    DB_NAME,
    DB_VERSION,
    STORES,
    DEFAULT_PREFS,
    open,
    getAll,
    get,
    put,
    bulkPut,
    remove,
    clearStore,
    clearAll,
    getPrefs,
    savePrefs,
    resetPrefs,
    estimateStorage,
    formatBytes,
    uid
  };
})();
