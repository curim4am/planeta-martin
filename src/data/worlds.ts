export type WorldId = 'galaxia' | 'atelier' | 'dielna' | 'karty' | 'veza' | 'expedicie';
export type Route = 'domov' | WorldId | 'mostik' | 'rodic';

export interface World {
  id: WorldId;
  name: string;
  short: string;
  tagline: string;
  color: string;
  glow: string;
  crystalHint: string;
}

/** Šesť mesiacov Planéty Martin. Poradie = poradie na obežnej dráhe. */
export const WORLDS: World[] = [
  { id: 'galaxia', name: 'Hviezdna observatória', short: 'Galaxia', tagline: 'Planéty, astrofotky a Martinove objavy', color: '#9B8CFF', glow: '#6C5CFF', crystalHint: 'Pozri sa poriadne na oblohu nad observatóriou.' },
  { id: 'atelier', name: 'Ateliér farieb', short: 'Ateliér', tagline: 'Kresby, maľby a kresliaca doska', color: '#FF6F91', glow: '#FF3D6E', crystalHint: 'Medzi farebnými škvrnami sa niečo trblieta.' },
  { id: 'dielna', name: 'Kocková dielňa', short: 'LEGO dielňa', tagline: 'Výstava stavieb a staviteľské výzvy', color: '#FFC53D', glow: '#FFAA00', crystalHint: 'Jedna kocka v dielni nie je kocka.' },
  { id: 'karty', name: 'Kartová komnata', short: 'Karty', tagline: 'Zbierka Pokémon kartičiek a kvízy', color: '#3FE0B5', glow: '#00C48C', crystalHint: 'Niektoré karty majú tajomstvo na rube.' },
  { id: 'veza', name: 'Veža čísel', short: 'Matika', tagline: 'Úlohy, hlavolamy a poschodia veže', color: '#5AA9FF', glow: '#2E7BFF', crystalHint: 'Na vrchole veže svieti jedno okno inak.' },
  { id: 'expedicie', name: 'Expedície', short: 'Expedície', tagline: 'Hory, more, lyže a mapa objavov', color: '#FF8A4C', glow: '#FF5A1F', crystalHint: 'Za horami vychádza niečo, čo nie je slnko.' },
];

export const worldById = (id: string) => WORLDS.find(w => w.id === id);
