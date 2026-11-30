/** Objaviteľské tipy – skutočné miesta so zaujímavosťami. Martin si ich môže uložiť ako „chcem tam ísť“. */
export interface Tip { id: string; name: string; country: string; lat: number; lon: number; theme: 'hory' | 'more' | 'vesmir' | 'priroda'; fact: string }

export const TIPS: Tip[] = [
  { id: 'atacama', name: 'Púšť Atacama', country: 'Čile', lat: -24.5, lon: -69.25, theme: 'vesmir', fact: 'Jedno z najsuchších miest na Zemi. Obloha je tam taká čistá, že tam stoja jedny z najväčších ďalekohľadov sveta.' },
  { id: 'lapalma', name: 'La Palma', country: 'Kanárske ostrovy, Španielsko', lat: 28.75, lon: -17.88, theme: 'vesmir', fact: 'Ostrov, ktorý chráni tmu: má prísne pravidlá pre svetlá, aby astronómovia videli hviezdy.' },
  { id: 'kennedy', name: 'Kennedyho vesmírne stredisko', country: 'Florida, USA', lat: 28.57, lon: -80.65, theme: 'vesmir', fact: 'Odtiaľto štartovali rakety Apollo k Mesiacu a dodnes odtiaľ štartujú rakety.' },
  { id: 'island', name: 'Island', country: 'Island', lat: 64.9, lon: -18.6, theme: 'priroda', fact: 'Krajina sopiek, ľadovcov a gejzírov. V zime tam možno vidieť polárnu žiaru.' },
  { id: 'lofoty', name: 'Lofoty', country: 'Nórsko', lat: 68.2, lon: 14.0, theme: 'more', fact: 'Ostrovy za polárnym kruhom so strmými horami priamo nad morom.' },
  { id: 'matterhorn', name: 'Matterhorn', country: 'Švajčiarsko', lat: 45.98, lon: 7.66, theme: 'hory', fact: 'Hora v tvare zubu vysoká 4 478 m. Pod ňou sú lyžiarske svahy, kde sa dá lyžovať aj v lete na ľadovci.' },
  { id: 'everest', name: 'Mount Everest', country: 'Nepál / Čína', lat: 27.99, lon: 86.93, theme: 'hory', fact: 'Najvyššia hora sveta – 8 849 m nad morom.' },
  { id: 'fudzi', name: 'Hora Fudži', country: 'Japonsko', lat: 35.36, lon: 138.73, theme: 'hory', fact: 'Sopka vysoká 3 776 m, symbol Japonska. Má takmer dokonalý tvar kužeľa.' },
  { id: 'bariera', name: 'Veľká koralová bariéra', country: 'Austrália', lat: -18.3, lon: 147.7, theme: 'more', fact: 'Najväčší koralový útes na svete – je viditeľný aj z vesmíru.' },
  { id: 'chorvatsko', name: 'Chorvátske ostrovy', country: 'Chorvátsko', lat: 43.5, lon: 16.4, theme: 'more', fact: 'Chorvátsko má viac ako tisíc ostrovov v Jadranskom mori.' },
  { id: 'gize', name: 'Pyramídy v Gíze', country: 'Egypt', lat: 29.98, lon: 31.13, theme: 'priroda', fact: 'Postavené pred viac ako 4 500 rokmi z obrovských kamenných kvádrov – bez žeriavov.' },
  { id: 'laponsko', name: 'Laponsko', country: 'Fínsko', lat: 68.0, lon: 26.0, theme: 'priroda', fact: 'Krajina snehu a sobov. V zime je slnko len krátko a na oblohe tancuje polárna žiara.' },
];
