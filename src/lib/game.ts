import type { Item, Progress } from './types';

/** Úrovne – rastú pomaly, aby to bolo o objavovaní, nie o honbe za bodmi. */
export const LEVELS = [
  { xp: 0, title: 'Kadet' },
  { xp: 100, title: 'Mladý prieskumník' },
  { xp: 250, title: 'Hviezdny navigátor' },
  { xp: 450, title: 'Staviteľ svetov' },
  { xp: 700, title: 'Kapitán expedície' },
  { xp: 1000, title: 'Strážca galaxie' },
  { xp: 1400, title: 'Veliteľ planéty' },
  { xp: 1900, title: 'Legenda vesmíru' },
  { xp: 2500, title: 'Majster objaviteľ' },
];

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i], next = LEVELS[i + 1];
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { level: i + 1, title: cur.title, next, pct };
}

export interface Badge { id: string; name: string; desc: string; icon: string; test: (p: Progress, items: Item[]) => boolean }

const own = (items: Item[], kind: Item['kind']) => items.filter(i => i.kind === kind && !i.demo).length;

/** Odznaky oceňujú zvedavosť a tvorbu, nie rýchlosť ani dokonalosť. */
export const BADGES: Badge[] = [
  { id: 'start', name: 'Prvý štart', desc: 'Odštartoval si z vlastnej planéty.', icon: 'rocket', test: p => p.visited.length >= 1 },
  { id: 'all-worlds', name: 'Obežník', desc: 'Navštívil si všetkých 6 mesiacov.', icon: 'orbit', test: p => p.visited.length >= 6 },
  { id: 'planets', name: 'Planetológ', desc: 'Preskúmal si všetkých 8 planét.', icon: 'globe', test: p => p.facts.filter(f => f !== 'slnko' && f !== 'mesiac').length >= 8 },
  { id: 'painter', name: 'Maliar svetla', desc: 'Nakreslil si obrázok na kresliacej doske.', icon: 'brush', test: p => p.drawings >= 1 },
  { id: 'builder', name: 'Majster kociek', desc: 'Splnil si 3 staviteľské výzvy.', icon: 'blocks', test: p => p.legoChallenges.filter(c => c.done).length >= 3 },
  { id: 'collector', name: 'Zberateľ', desc: 'V albume máš aspoň 10 vlastných kartičiek.', icon: 'layers', test: (_p, items) => own(items, 'card') >= 10 },
  { id: 'quiz', name: 'Kartový expert', desc: 'Správne si odpovedal na 10 kvízových otázok.', icon: 'sparkles', test: p => p.quizCorrect.length >= 10 },
  { id: 'tower3', name: 'Lezec veže', desc: 'Odomkol si 3. poschodie Veže čísel.', icon: 'building', test: p => Object.values(p.mathBest).filter(v => v >= 4).length >= 2 },
  { id: 'tower-top', name: 'Vrchol veže', desc: 'Zdolal si všetkých 6 poschodí.', icon: 'crown', test: p => Object.values(p.mathBest).filter(v => v >= 4).length >= 6 },
  { id: 'riddler', name: 'Lúštiteľ', desc: 'Vyriešil si 5 hlavolamov.', icon: 'puzzle', test: p => p.riddles.length >= 5 },
  { id: 'dreamer', name: 'Snílek', desc: 'Pridal si 3 miesta, kam chceš raz ísť.', icon: 'map', test: p => p.wishlist.length >= 3 },
  { id: 'crystals', name: 'Lovec kryštálov', desc: 'Našiel si všetkých 6 hviezdnych kryštálov.', icon: 'gem', test: p => p.crystals.length >= 6 },
  { id: 'daily5', name: 'Dobrodruh dní', desc: 'Splnil si 5 denných výziev (kedykoľvek, nemusia ísť po sebe).', icon: 'sun', test: p => Object.values(p.daily).filter(Boolean).length >= 5 },
];

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function seeded(seedStr: string) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
