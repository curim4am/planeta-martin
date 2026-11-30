import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Item, Progress, Settings } from './types';
import { clearItems, deleteItem, loadItems, readLS, saveItem, uid, writeLS } from './db';
import { BADGES, levelOf } from './game';
import { DEMO_ITEMS } from '../data/demo';

const P_KEY = 'pm.progress.v1';
const S_KEY = 'pm.settings.v1';

export const DEFAULT_PROGRESS: Progress = {
  xp: 0, awarded: [], visited: [], facts: [], crystals: [], mathBest: {}, mathRounds: 0,
  riddles: [], quizCorrect: [], daily: {}, legoChallenges: [], wishlist: [], drawings: 0,
  avatar: { suit: '#3FF0C9', visor: '#FF8A3D', patch: 'rocket' }, log: [],
};
const DEFAULT_SETTINGS: Settings = { showDemo: true, breakReminder: true };

export interface Toast { id: string; kind: 'xp' | 'level' | 'badge' | 'crystal' | 'info'; title: string; sub?: string; xp?: number }

interface Ctx {
  progress: Progress;
  settings: Settings;
  items: Item[];          // vlastné + (voliteľne) demo
  ownItems: Item[];
  ready: boolean;
  toasts: Toast[];
  dismissToast: (id: string) => void;
  notify: (t: Omit<Toast, 'id'>) => void;
  /** Pridá XP. Ak je zadaný onceKey, odmena sa dá získať iba raz. Vráti true, ak sa odmena pripísala. */
  award: (xp: number, text: string, onceKey?: string) => boolean;
  update: (fn: (p: Progress) => Progress) => void;
  setSettings: (s: Partial<Settings>) => void;
  addItem: (i: Omit<Item, 'id' | 'createdAt'> & Partial<Pick<Item, 'id' | 'createdAt'>>) => Promise<Item>;
  patchItem: (id: string, patch: Partial<Item>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  exportAll: () => string;
  importAll: (json: string) => Promise<number>;
  resetProgress: () => void;
}

const StoreCtx = createContext<Ctx>(null!);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => readLS(P_KEY, DEFAULT_PROGRESS));
  const [settings, setSettingsState] = useState<Settings>(() => readLS(S_KEY, DEFAULT_SETTINGS));
  const [own, setOwn] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const progressRef = useRef(progress);

  useEffect(() => { loadItems().then(i => { setOwn(i); setReady(true); }); }, []);
  useEffect(() => writeLS(P_KEY, progress), [progress]);
  useEffect(() => writeLS(S_KEY, settings), [settings]);

  const items = useMemo(() => (settings.showDemo ? [...own, ...DEMO_ITEMS] : own), [own, settings.showDemo]);

  const notify = useCallback((t: Omit<Toast, 'id'>) => {
    const id = uid();
    setToasts(ts => [...ts.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), t.kind === 'xp' ? 2600 : 4200);
  }, []);
  const dismissToast = useCallback((id: string) => setToasts(ts => ts.filter(x => x.id !== id)), []);

  // Sledovanie nových odznakov a úrovní
  const badgeRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!ready) return;
    const now = new Set(BADGES.filter(b => b.test(progress, own)).map(b => b.id));
    if (badgeRef.current) {
      for (const id of now) if (!badgeRef.current.has(id)) {
        const b = BADGES.find(x => x.id === id)!;
        notify({ kind: 'badge', title: `Nový odznak: ${b.name}`, sub: b.desc });
      }
    }
    badgeRef.current = now;
  }, [progress, own, ready, notify]);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(progressRef.current);
    progressRef.current = next;
    setProgress(next);
  }, []);

  const award = useCallback((xp: number, text: string, onceKey?: string) => {
    const p = progressRef.current;
    if (onceKey && p.awarded.includes(onceKey)) return false;
    const before = levelOf(p.xp).level;
    const next: Progress = {
      ...p,
      xp: p.xp + xp,
      awarded: onceKey ? [...p.awarded, onceKey] : p.awarded,
      log: [{ t: Date.now(), text, xp }, ...p.log].slice(0, 40),
    };
    progressRef.current = next;
    setProgress(next);
    notify({ kind: 'xp', title: text, xp });
    const after = levelOf(next.xp);
    if (after.level > before) setTimeout(() => notify({ kind: 'level', title: `Úroveň ${after.level}: ${after.title}`, sub: 'Tvoja planéta rastie s tebou.' }), 700);
    return true;
  }, [notify]);

  const setSettings = useCallback((s: Partial<Settings>) => setSettingsState(cur => ({ ...cur, ...s })), []);

  const addItem: Ctx['addItem'] = useCallback(async (i) => {
    const item: Item = { ...i, id: i.id ?? uid(), createdAt: i.createdAt ?? Date.now() } as Item;
    await saveItem(item);
    setOwn(cur => [item, ...cur.filter(x => x.id !== item.id)]);
    return item;
  }, []);
  const patchItem = useCallback(async (id: string, patch: Partial<Item>) => {
    const cur = own.find(i => i.id === id);
    if (!cur) return;
    const next = { ...cur, ...patch };
    await saveItem(next);
    setOwn(list => list.map(i => (i.id === id ? next : i)));
  }, [own]);
  const removeItem = useCallback(async (id: string) => {
    await deleteItem(id);
    setOwn(list => list.filter(i => i.id !== id));
  }, []);

  const exportAll = useCallback(() => JSON.stringify({
    app: 'planeta-martin', version: 1, exportedAt: new Date().toISOString(),
    progress: progressRef.current, settings: { ...settings, pinHash: undefined }, items: own,
  }), [own, settings]);

  const importAll = useCallback(async (json: string) => {
    const data = JSON.parse(json);
    if (data?.app !== 'planeta-martin' || !Array.isArray(data.items)) throw new Error('Toto nie je záloha Planéty Martin.');
    await clearItems();
    for (const it of data.items as Item[]) await saveItem(it);
    setOwn([...(data.items as Item[])].sort((a, b) => b.createdAt - a.createdAt));
    if (data.progress) { progressRef.current = { ...DEFAULT_PROGRESS, ...data.progress }; setProgress(progressRef.current); }
    return data.items.length as number;
  }, []);

  const resetProgress = useCallback(() => { progressRef.current = DEFAULT_PROGRESS; setProgress(DEFAULT_PROGRESS); badgeRef.current = null; }, []);

  const value: Ctx = {
    progress, settings, items, ownItems: own, ready, toasts, dismissToast, notify, award, update,
    setSettings, addItem, patchItem, removeItem, exportAll, importAll, resetProgress,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

/** Hviezdny kryštál – jeden ukrytý v každom svete. */
export function useCrystal(worldId: string) {
  const { progress, update, award, notify } = useStore();
  const found = progress.crystals.includes(worldId);
  const collect = () => {
    if (found) return;
    update(p => ({ ...p, crystals: [...p.crystals, worldId] }));
    award(25, 'Našiel si hviezdny kryštál!', 'crystal:' + worldId);
    notify({ kind: 'crystal', title: 'Hviezdny kryštál!', sub: `Máš ${progress.crystals.length + 1} zo 6. Uložený je na Veliteľskom mostíku.` });
  };
  return { found, collect };
}
