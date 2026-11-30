/** Slnečná sústava – overené fakty, jednoducho povedané. Veľkosti v aplikácii nie sú v mierke. */
export interface Body { id: string; name: string; color: string; color2: string; size: number; orbit: number; period: number; gravity: number; ring?: boolean; facts: string[]; stat: string }

export const PLANETS: Body[] = [
  { id: 'merkur', name: 'Merkúr', color: '#b9b3ad', color2: '#6f6862', size: 12, orbit: 1, period: 14, gravity: 0.38, stat: 'Rok trvá 88 dní',
    facts: ['Je najmenšia planéta a je najbližšie k Slnku.', 'Okolo Slnka obehne za 88 dní – tvoj rok by tam mal iba 88 dní.', 'Nemá takmer žiadnu atmosféru, preto je cez deň horúco a v noci mráz.'] },
  { id: 'venusa', name: 'Venuša', color: '#ffd9a0', color2: '#c98b3e', size: 17, orbit: 2, period: 22, gravity: 0.91, stat: 'Asi 465 °C',
    facts: ['Je najhorúcejšia planéta – aj keď nie je najbližšie k Slnku. Hustá atmosféra drží teplo ako perina.', 'Otáča sa opačne ako väčšina planét.', 'Jej deň je dlhší ako jej rok!'] },
  { id: 'zem', name: 'Zem', color: '#5ab0ff', color2: '#1f7a4d', size: 18, orbit: 3, period: 30, gravity: 1, stat: 'Domov',
    facts: ['Jediná planéta, o ktorej vieme, že je na nej život.', 'Asi 71 % povrchu pokrýva voda – preto je modrá.', 'Má jeden veľký mesiac – Mesiac.'] },
  { id: 'mars', name: 'Mars', color: '#ff7b4a', color2: '#9c3216', size: 14, orbit: 4, period: 40, gravity: 0.38, stat: 'Olympus Mons',
    facts: ['Je červený, lebo jeho prach obsahuje veľa hrdze (oxidu železa).', 'Je na ňom Olympus Mons – sopka asi 2,5-krát vyššia ako Mount Everest.', 'Po jeho povrchu jazdia robotické vozidlá – rovery.'] },
  { id: 'jupiter', name: 'Jupiter', color: '#f1c28d', color2: '#b5764a', size: 40, orbit: 5, period: 60, gravity: 2.53, stat: 'Najväčšia planéta',
    facts: ['Je najväčšia planéta – zmestilo by sa doň viac ako 1 000 Zemí.', 'Veľká červená škvrna je obrovská búrka, väčšia než celá Zem.', 'Má desiatky mesiacov, napríklad Io, Európu, Ganymedes a Kallisto.'] },
  { id: 'saturn', name: 'Saturn', color: '#f4dca0', color2: '#c49a52', size: 34, orbit: 6, period: 80, gravity: 1.07, ring: true, stat: 'Prstence z ľadu',
    facts: ['Jeho prstence sú z kúskov ľadu a kameňov – od zrniek až po veľké balvany.', 'Je tak ľahký, že keby existovala dosť veľká vaňa, Saturn by v nej plával.', 'Je to plynný obor – nedá sa na ňom pristáť.'] },
  { id: 'uran', name: 'Urán', color: '#a6f0ef', color2: '#4bb3c2', size: 24, orbit: 7, period: 100, gravity: 0.9, stat: 'Kotúľa sa na boku',
    facts: ['Otáča sa „na boku“ – akoby sa kotúľal po svojej dráhe.', 'Je ľadový obor a patrí k najchladnejším planétam.', 'Je taký ďaleko, že bez ďalekohľadu ho skoro nevidno.'] },
  { id: 'neptun', name: 'Neptún', color: '#5a7dff', color2: '#2b3fa8', size: 23, orbit: 8, period: 120, gravity: 1.14, stat: 'Objavený matikou',
    facts: ['Fúkajú tam najsilnejšie vetry v Slnečnej sústave – rýchlejšie ako 2 000 km/h.', 'Vedci ho najprv vypočítali matematikou a až potom ho uvideli ďalekohľadom (1846).', 'Jeden obeh okolo Slnka mu trvá asi 165 rokov.'] },
];

export const SUN_FACTS = ['Slnko je hviezda – najbližšia hviezda k nám.', 'Tvorí asi 99,8 % hmotnosti celej Slnečnej sústavy.', 'Svetlo zo Slnka k nám letí asi 8 minút.'];
export const MOON = { name: 'Mesiac', gravity: 0.166 };
