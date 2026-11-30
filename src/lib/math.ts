/** Generátory úloh pre 3. ročník ZŠ. Každé kolo je iné. */
export interface Problem { text: string; answer: number; choices?: string[] }

const R = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export interface Floor { id: string; name: string; desc: string; gen: () => Problem }

export const FLOORS: Floor[] = [
  { id: 'f1', name: 'Prízemie: Štartovacia rampa', desc: 'Sčítanie a odčítanie do 100', gen: () => {
    if (Math.random() < 0.5) { const a = R(15, 79), b = R(6, Math.min(39, 100 - a)); return { text: `${a} + ${b} = ?`, answer: a + b }; }
    const a = R(30, 99), b = R(6, a - 10); return { text: `${a} − ${b} = ?`, answer: a - b };
  } },
  { id: 'f2', name: '1. poschodie: Násobiaci motor', desc: 'Malá násobilka 2 až 5', gen: () => {
    const a = R(2, 5), b = R(1, 10); return Math.random() < 0.5 ? { text: `${a} × ${b} = ?`, answer: a * b } : { text: `${b} × ${a} = ?`, answer: a * b };
  } },
  { id: 'f3', name: '2. poschodie: Deliaca komora', desc: 'Násobilka 6 až 10 a delenie', gen: () => {
    const a = R(6, 10), b = R(2, 10);
    return Math.random() < 0.55 ? { text: `${a} × ${b} = ?`, answer: a * b } : { text: `${a * b} : ${a} = ?`, answer: b };
  } },
  { id: 'f4', name: '3. poschodie: Tisícový most', desc: 'Počítanie so stovkami a desiatkami do 1000', gen: () => {
    if (Math.random() < 0.5) { const a = R(12, 70) * 10, b = R(5, Math.min(40, 100 - a / 10)) * 10; return { text: `${a} + ${b} = ?`, answer: a + b }; }
    const a = R(30, 99) * 10, b = R(4, a / 10 - 5) * 10; return { text: `${a} − ${b} = ?`, answer: a - b };
  } },
  { id: 'f5', name: '4. poschodie: Misia s príbehom', desc: 'Slovné úlohy', gen: () => pick([
    () => { const r = R(3, 6), k = R(3, 8); return { text: `Martin ukladá kartičky do ${r} radov. V každom rade je ${k} kartičiek. Koľko kartičiek je spolu?`, answer: r * k }; },
    () => { const a = R(120, 400), b = R(40, 150); return { text: `Raketa preletela ${a} km a potom ešte ${b} km. Koľko kilometrov preletela spolu?`, answer: a + b }; },
    () => { const n = R(3, 6), d = R(4, 9); return { text: `${n * d} LEGO kociek rozdelíme spravodlivo do ${n} krabičiek. Koľko kociek bude v každej?`, answer: d }; },
    () => { const z = R(4, 9) * 10, u = R(1, 3) * 10; return { text: `Na lyžiarskom svahu bolo ${z} lyžiarov. ${u} išlo na obed. Koľko lyžiarov zostalo na svahu?`, answer: z - u }; },
    () => { const s = R(3, 7), m = R(2, 4); return { text: `Na pláži je ${s} hradov z piesku. Každý má ${m} veže. Koľko veží je spolu?`, answer: s * m }; },
    () => { const p = R(2, 5); return { text: `Astronaut zje za deň ${p} tuby jedla. Koľko tub zje za týždeň (7 dní)?`, answer: p * 7 }; },
  ])() },
  { id: 'f6', name: 'Vrchol: Hviezdna logika', desc: 'Postupnosti a porovnávanie', gen: () => {
    if (Math.random() < 0.5) {
      const s = R(1, 20), d = R(2, 9);
      const seq = [0, 1, 2, 3].map(i => s + i * d);
      return { text: `Ktoré číslo pokračuje? ${seq.join(', ')}, …`, answer: s + 4 * d };
    }
    const a = R(3, 9), b = R(3, 9), n = a * b + pick([-3, -1, 0, 1, 4]);
    const ans = a * b > n ? 0 : a * b < n ? 1 : 2;
    return { text: `Porovnaj: ${a} × ${b}  ?  ${n}`, answer: ans, choices: ['>', '<', '='] };
  } },
];
