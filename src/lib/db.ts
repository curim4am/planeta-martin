/**
 * Lokálne úložisko. Všetko zostáva iba v tomto prehliadači – nič sa neodosiela na internet.
 * Obsah (obrázky) → IndexedDB, malé nastavenia a postup → localStorage.
 * Neskôr sa dá jednoducho nahradiť backendom: stačí reimplementovať tieto funkcie.
 */
import type { Item } from './types';

const DB = 'planeta-martin';
const STORE = 'items';
let memory: Item[] = []; // záloha, ak IndexedDB nie je dostupná

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) { reject(e); }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r ? (r as IDBRequest<T>).result : undefined);
    t.onerror = () => reject(t.error);
  });
}

export async function loadItems(): Promise<Item[]> {
  try { return ((await tx<Item[]>('readonly', s => s.getAll())) ?? []).sort((a, b) => b.createdAt - a.createdAt); }
  catch { return memory; }
}
export async function saveItem(item: Item) {
  try { await tx('readwrite', s => { s.put(item); }); }
  catch { memory = [item, ...memory.filter(i => i.id !== item.id)]; }
}
export async function deleteItem(id: string) {
  try { await tx('readwrite', s => { s.delete(id); }); }
  catch { memory = memory.filter(i => i.id !== id); }
}
export async function clearItems() {
  try { await tx('readwrite', s => { s.clear(); }); } catch { memory = []; }
}

export function readLS<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? { ...fallback, ...JSON.parse(v) } : fallback; }
  catch { return fallback; }
}
export function writeLS(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* úložisko nedostupné */ }
}

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
