import { useCallback } from 'react';

const STORAGE_KEY = 'mi_tutora_recently_viewed';
const MAX_ITEMS = 20;

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // quota exceeded or private browsing — silently skip
  }
}

export function useRecentlyViewed() {
  const getItems = useCallback(() => readStorage(), []);

  const addItem = useCallback((item) => {
    // item: { id, type, label, sublabel, url }
    // Deduplicate by id + type, newest first, cap at MAX_ITEMS
    const existing = readStorage().filter(
      (e) => !(e.id === item.id && e.type === item.type),
    );
    writeStorage(
      [{ ...item, viewedAt: Date.now() }, ...existing].slice(0, MAX_ITEMS),
    );
  }, []);

  const clearItems = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  return { getItems, addItem, clearItems };
}
