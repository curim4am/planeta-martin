import { seeded, today } from '../lib/game';
import type { Route } from './worlds';

export interface Daily { text: string; area: string; icon: string; route?: Route }

/** Denné výzvy – krátke, tvorivé, bez časového limitu. Splnenie potvrdí sám Martin. */
export const DAILY: Daily[] = [
  { area: 'Tvorba', icon: 'brush', text: 'Nakresli planétu, ktorú ešte nikto neobjavil. Akú má farbu a kto na nej žije?', route: 'atelier' },
  { area: 'Pozorovanie', icon: 'telescope', text: 'Večer sa pozri z okna na oblohu. Vidíš Mesiac? Aký má dnes tvar?' },
  { area: 'LEGO', icon: 'blocks', text: 'Postav z kociek vozidlo, ktoré by vedelo jazdiť po Marse.', route: 'dielna' },
  { area: 'Matika', icon: 'calc', text: 'Vylez na jedno poschodie Veže čísel – rýchlosť nehrá rolu.', route: 'veza' },
  { area: 'Príroda', icon: 'mountain', text: 'Nájdi vonku tri rôzne listy alebo kamene a porovnaj ich tvary.' },
  { area: 'Tvorba', icon: 'palette', text: 'Namaľuj more len tromi farbami. Koľko odtieňov z nich vymiešaš?', route: 'atelier' },
  { area: 'Vesmír', icon: 'rocket', text: 'Zisti, koľko by si vážil na Jupiteri. Pomôže ti Hviezdna váha.', route: 'galaxia' },
  { area: 'Objavovanie', icon: 'map', text: 'Vyber na mape miesto, kam by si sa raz chcel pozrieť, a prečo.', route: 'expedicie' },
  { area: 'Hlavolam', icon: 'puzzle', text: 'Vyrieš jeden hlavolam vo Veži čísel. Môžeš ho vysvetliť aj niekomu doma.', route: 'veza' },
  { area: 'Fotografia', icon: 'star', text: 'Odfoť (alebo nakresli) niečo zaujímavé, čo bežne nikto nevidí – detail, tieň, odraz.' },
  { area: 'LEGO', icon: 'blocks', text: 'Postav niečo len z 10 kociek. Čo všetko sa dá vymyslieť z tak mála?', route: 'dielna' },
  { area: 'Karty', icon: 'layers', text: 'Roztrieď svoje kartičky podľa typu. Ktorého typu máš najviac?', route: 'karty' },
  { area: 'Vesmír', icon: 'globe', text: 'Preskúmaj jednu planétu, o ktorej toho vieš najmenej.', route: 'galaxia' },
  { area: 'Tvorba', icon: 'sparkles', text: 'Vymysli vlastného tvora: meno, typ, schopnosť. Nakresli ho.', route: 'atelier' },
];

export function dailyFor(date = today()): Daily {
  const r = seeded('daily:' + date);
  return DAILY[Math.floor(r() * DAILY.length)];
}

/** Valce generátora staviteľských výziev v Kockovej dielni. */
export const LEGO_REELS = {
  what: ['vesmírnu stanicu', 'horskú chatu', 'podmorskú základňu', 'lyžiarsky vlek', 'robota-pomocníka', 'maják', 'raketu', 'most', 'teleskop', 'loď', 'zvieratko', 'stroj na nápady'],
  twist: ['s niečím, čo sa točí', 'iba z troch farieb', 'čo sa zmestí do dlane', 's tajnou skrýšou', 'čo by fungovalo na Marse', 'pre mravca', 's dvierkami, ktoré sa otvárajú', 'čo vyzerá inak z každej strany', 'symetrické', 'pre snehuliaka'],
  bonus: ['Daj mu meno.', 'Vymysli, kto v ňom býva.', 'Odfoť ho z netradičného uhla.', 'Nakresli k nemu plán.', 'Vymysli mu príbeh.', 'Ukáž ho niekomu doma.'],
};
