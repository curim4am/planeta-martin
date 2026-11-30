/**
 * UKÁŽKOVÝ (DEMO) OBSAH
 * ---------------------
 * Nič z tohto nie je skutočný Martinov zážitok ani výtvor. Sú to len zástupné položky,
 * aby svet nebol prázdny. Skutočný obsah pridáva rodič v Rodičovskej zóne
 * (alebo priamo sem do súboru). Demo sa dá jedným prepínačom skryť.
 */
import type { Item } from '../lib/types';
import { seeded } from '../lib/game';

const svg = (body: string, w = 800, h = 600) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);

function stars(r: () => number, n: number, w: number, h: number) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() * 1.6 + 0.3).toFixed(2)}" fill="#fff" opacity="${(r() * 0.7 + 0.3).toFixed(2)}"/>`;
  return s;
}

/** Zástupná „astrofotka“ – generovaná hmlovina. */
export function demoNebula(seed: string, a: string, b: string) {
  const r = seeded(seed);
  const blobs = Array.from({ length: 5 }, (_, i) =>
    `<ellipse cx="${200 + r() * 400}" cy="${150 + r() * 300}" rx="${120 + r() * 180}" ry="${80 + r() * 140}" fill="url(#g${i % 2})" opacity="${0.35 + r() * 0.4}" transform="rotate(${r() * 180} 400 300)"/>`).join('');
  return svg(`<defs><radialGradient id="g0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient><radialGradient id="g1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><filter id="f"><feGaussianBlur stdDeviation="30"/></filter></defs><rect width="800" height="600" fill="#05060f"/><g filter="url(#f)">${blobs}</g>${stars(r, 260, 800, 600)}<circle cx="${300 + r() * 200}" cy="${220 + r() * 160}" r="3.2" fill="#fff"/>`);
}

/** Zástupná „kresba“ – jednoduchá kompozícia ako z voskoviek. */
export function demoDrawing(seed: string, palette: string[]) {
  const r = seeded(seed);
  const shapes = Array.from({ length: 7 }, () => {
    const c = palette[Math.floor(r() * palette.length)];
    const x = 80 + r() * 640, y = 80 + r() * 440, s = 40 + r() * 120;
    return r() > 0.5
      ? `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="${c}" opacity=".85"/>`
      : `<path d="M${x} ${y} q ${s} ${-s} ${s * 2} 0 t ${s * 2} 0" stroke="${c}" stroke-width="${8 + r() * 10}" fill="none" stroke-linecap="round"/>`;
  }).join('');
  return svg(`<rect width="800" height="600" fill="#f7f2e8"/>${shapes}<text x="400" y="560" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#00000055">ukážka – sem patrí Martinova kresba</text>`);
}

/** Zástupná „LEGO stavba“ – izometrické kocky. */
export function demoBricks(seed: string, palette: string[]) {
  const r = seeded(seed);
  let out = '';
  for (let row = 0; row < 6; row++) for (let col = 0; col < 6 - row; col++) {
    if (r() < 0.25) continue;
    const c = palette[Math.floor(r() * palette.length)];
    const x = 190 + col * 74 + row * 37, y = 470 - row * 52;
    out += `<g><rect x="${x}" y="${y}" width="70" height="46" rx="5" fill="${c}"/><rect x="${x}" y="${y}" width="70" height="8" rx="4" fill="#ffffff44"/><rect x="${x + 12}" y="${y - 9}" width="16" height="10" rx="3" fill="${c}"/><rect x="${x + 42}" y="${y - 9}" width="16" height="10" rx="3" fill="${c}"/></g>`;
  }
  return svg(`<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2550"/><stop offset="1" stop-color="#0b1024"/></linearGradient></defs><rect width="800" height="600" fill="url(#b)"/><ellipse cx="400" cy="530" rx="300" ry="24" fill="#00000055"/>${out}`);
}

/** Zástupná „fotka z výletu“ – krajina. */
export function demoLandscape(seed: string, kind: 'hory' | 'more' | 'chata') {
  const r = seeded(seed);
  if (kind === 'more') return svg(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb37a"/><stop offset=".55" stop-color="#ff7aa2"/><stop offset="1" stop-color="#3a3f8f"/></linearGradient></defs><rect width="800" height="600" fill="url(#s)"/><circle cx="${300 + r() * 200}" cy="330" r="70" fill="#fff3c4"/><rect y="340" width="800" height="260" fill="#1f5f8b"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${360 + i * 24} q 100 -10 200 0 t 200 0 t 200 0 t 200 0" stroke="#ffffff22" stroke-width="3" fill="none"/>`).join('')}<path d="M0 560 Q 300 500 800 580 L800 600 L0 600Z" fill="#f2d7a6"/>`);
  if (kind === 'chata') return svg(`<rect width="800" height="600" fill="#0d1838"/>${stars(r, 120, 800, 300)}<path d="M0 420 L180 250 L330 380 L500 210 L800 430 L800 600 L0 600Z" fill="#1d2b55"/><path d="M0 480 Q 400 420 800 490 L800 600 L0 600Z" fill="#e9f0ff"/><g transform="translate(330 360)"><path d="M0 70 L70 10 L140 70Z" fill="#6b3b2a"/><rect x="15" y="68" width="110" height="70" fill="#8a5236"/><rect x="55" y="95" width="30" height="43" fill="#3a1f15"/><rect x="25" y="85" width="22" height="20" fill="#ffd166"/><rect x="95" y="85" width="22" height="20" fill="#ffd166"/></g>`);
  return svg(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc8ff"/><stop offset="1" stop-color="#dff1ff"/></linearGradient></defs><rect width="800" height="600" fill="url(#s)"/><path d="M0 420 L160 200 L260 300 L420 110 L580 300 L680 220 L800 330 L800 600 L0 600Z" fill="#5b6f9c"/><path d="M380 160 L420 110 L462 165 L440 175 L420 160 L400 178Z" fill="#fff"/><path d="M0 470 Q 400 380 800 480 L800 600 L0 600Z" fill="#fff"/><path d="M120 600 Q 300 470 520 520" stroke="#d6e4ff" stroke-width="10" fill="none" stroke-dasharray="20 14"/>`);
}

const t0 = Date.UTC(2026, 0, 1);

export const DEMO_ITEMS: Item[] = [
  { id: 'd-astro-1', kind: 'astro', demo: true, createdAt: t0 + 9, title: 'Ukážka: hmlovina', text: 'Sem patrí Martinova fotka z DwarfLab. Rodič ju pridá v Rodičovskej zóne.', image: demoNebula('a1', '#ff5fa2', '#6c5cff') },
  { id: 'd-astro-2', kind: 'astro', demo: true, createdAt: t0 + 8, title: 'Ukážka: hviezdokopa', text: 'Zástupný obrázok – nahraď skutočnou astrofotkou.', image: demoNebula('a2', '#3ff0c9', '#2e7bff') },
  { id: 'd-astro-3', kind: 'astro', demo: true, createdAt: t0 + 7, title: 'Ukážka: galaxia', text: 'Zástupný obrázok – nahraď skutočnou astrofotkou.', image: demoNebula('a3', '#ffb347', '#ff3d6e') },
  { id: 'd-disc-1', kind: 'discovery', demo: true, createdAt: t0 + 6, title: 'Ukážka objavu', date: '—', text: 'Takto bude vyzerať zápis v denníku objavov: čo Martin pozoroval, kedy a čo ho prekvapilo.' },
  { id: 'd-art-1', kind: 'art', demo: true, artType: 'kresba', createdAt: t0 + 5, title: 'Ukážka kresby', image: demoDrawing('k1', ['#ff6f91', '#ffc53d', '#5aa9ff', '#3fe0b5']) },
  { id: 'd-art-2', kind: 'art', demo: true, artType: 'malba', createdAt: t0 + 4, title: 'Ukážka maľby', image: demoDrawing('k2', ['#9b8cff', '#ff8a4c', '#3fe0b5']) },
  { id: 'd-art-3', kind: 'art', demo: true, artType: 'kresba', createdAt: t0 + 3, title: 'Ukážka kresby', image: demoDrawing('k3', ['#2e7bff', '#ff3d6e', '#ffd166']) },
  { id: 'd-idea-1', kind: 'idea', demo: true, createdAt: t0 + 2, title: 'Ukážka nápadu', text: 'Sem si Martin zapisuje nápady – čo chce raz nakresliť, postaviť alebo vymyslieť.' },
  { id: 'd-lego-1', kind: 'lego', demo: true, createdAt: t0 + 3, title: 'Ukážka stavby', pieces: 120, text: 'Sem patrí fotka Martinovej LEGO stavby a pár slov o nej.', image: demoBricks('l1', ['#ffc53d', '#ff6f91', '#5aa9ff']) },
  { id: 'd-lego-2', kind: 'lego', demo: true, createdAt: t0 + 2, title: 'Ukážka stavby', pieces: 60, text: 'Zástupný obrázok – nahraď fotkou stavby.', image: demoBricks('l2', ['#3fe0b5', '#ff8a4c', '#eaf0ff']) },
  { id: 'd-card-1', kind: 'card', demo: true, createdAt: t0 + 4, title: 'Ukážková karta', element: 'elektrina', rarity: 2, hp: 60 },
  { id: 'd-card-2', kind: 'card', demo: true, createdAt: t0 + 3, title: 'Ukážková karta', element: 'ohen', rarity: 1, hp: 70 },
  { id: 'd-card-3', kind: 'card', demo: true, createdAt: t0 + 2, title: 'Ukážková karta', element: 'voda', rarity: 3, hp: 120 },
  { id: 'd-adv-1', kind: 'adventure', demo: true, category: 'lyze', createdAt: t0 + 5, title: 'Ukážka: lyžovačka', date: 'zima', text: 'Zástupný zápis. Sem patria skutočné spomienky z hôr a svahov.', image: demoLandscape('h1', 'hory') },
  { id: 'd-adv-2', kind: 'adventure', demo: true, category: 'more', createdAt: t0 + 4, title: 'Ukážka: pri mori', date: 'leto', text: 'Zástupný zápis. Sem patria skutočné spomienky z pláže.', image: demoLandscape('m1', 'more') },
  { id: 'd-place-1', kind: 'place', demo: true, status: 'visited', createdAt: t0, title: 'Ukážkový bod', text: 'Demo – rodič nahradí miestami, kde Martin naozaj bol.', lat: 47.0, lon: 11.0 },
];
