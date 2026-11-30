/** Druhy obsahu, ktorý sa dá do Martinovho sveta pridávať. */
export type ItemKind =
  | 'astro'      // astrofotky (DwarfLab)
  | 'discovery'  // Martinove vesmírne objavy / pozorovania
  | 'art'        // kresby a maľby
  | 'idea'       // nápady z nápadníka
  | 'lego'       // LEGO stavby
  | 'card'       // zberateľské kartičky
  | 'adventure'  // zážitky a výlety
  | 'place';     // body na mape objavov

export type Element =
  | 'trava' | 'ohen' | 'voda' | 'elektrina' | 'psychika'
  | 'boj' | 'tma' | 'kov' | 'drak' | 'normal';

export type AdventureCat = 'lyze' | 'hory' | 'more' | 'vylet' | 'chata';

export interface Item {
  id: string;
  kind: ItemKind;
  title: string;
  text?: string;
  date?: string;          // YYYY-MM-DD alebo voľný text ("leto")
  image?: string;         // dataURL (komprimovaný obrázok) – len lokálne
  createdAt: number;
  demo?: boolean;         // ukážkový obsah – dá sa skryť v rodičovskej zóne
  // voliteľné detaily podľa druhu
  artType?: 'kresba' | 'malba' | 'doska';
  pieces?: number;
  element?: Element;
  rarity?: 1 | 2 | 3;
  hp?: number;
  favorite?: boolean;
  category?: AdventureCat;
  lat?: number;
  lon?: number;
  status?: 'visited' | 'dream';
}

export interface LegoChallenge { id: string; text: string; done: boolean; createdAt: number }

export interface Avatar { suit: string; visor: string; patch: string }

export interface Progress {
  xp: number;
  awarded: string[];            // kľúče jednorazových odmien
  visited: string[];            // navštívené svety
  facts: string[];              // prečítané planéty
  crystals: string[];           // nájdené hviezdne kryštály
  mathBest: Record<string, number>;
  mathRounds: number;
  riddles: string[];
  quizCorrect: string[];
  daily: Record<string, boolean>;
  legoChallenges: LegoChallenge[];
  wishlist: string[];
  drawings: number;
  avatar: Avatar;
  log: { t: number; text: string; xp: number }[];
}

export interface Settings {
  pinHash?: string;
  showDemo: boolean;
  breakReminder: boolean;
}
