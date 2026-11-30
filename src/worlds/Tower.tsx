import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowLeft, Delete, Lock, Puzzle, Star } from 'lucide-react';
import { WorldShell, SceneTitle } from '../components/Shell';
import { Crystal, SectionTitle } from '../components/ui';
import { worldById } from '../data/worlds';
import { RIDDLES } from '../data/quiz';
import { FLOORS, type Problem } from '../lib/math';
import { useCrystal, useStore } from '../lib/store';

const W = worldById('veza')!;
type Tab = 'veza' | 'hlavolamy';
const ROUND = 5;

function TowerArt({ unlocked, crystal }: { unlocked: number; crystal: ReturnType<typeof useCrystal> }) {
  return (
    <div className="absolute bottom-0 right-8 hidden h-[260px] w-[170px] md:block" aria-hidden>
      <svg viewBox="0 0 170 260" className="h-full w-full">
        <defs><linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2E7BFF" /><stop offset="1" stopColor="#14306e" /></linearGradient></defs>
        <path d="M85 4 L120 40 H50Z" fill="#5AA9FF" />
        {FLOORS.map((_, i) => {
          const y = 40 + (5 - i) * 36;
          const lit = i < unlocked;
          return <g key={i}><rect x={40 - i * 2} y={y} width={90 + i * 4} height={34} rx="4" fill="url(#tw)" />
            {[0, 1, 2].map(k => <rect key={k} x={58 + k * 22 - i} y={y + 10} width="12" height="14" rx="2" fill={lit ? '#FFD166' : '#0b1024'} opacity={lit ? 0.95 : 1} />)}</g>;
        })}
        <rect x="20" y="256" width="130" height="4" rx="2" fill="#5AA9FF55" />
      </svg>
      <div className="pointer-events-auto"><Crystal found={crystal.found} onFind={crystal.collect} className="left-[63px] top-[22px]" size={16} /></div>
    </div>
  );
}

function Keypad({ value, onChange, onSubmit, disabled }: { value: string; onChange: (v: string) => void; onSubmit: () => void; disabled: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (disabled) return;
      if (/^\d$/.test(e.key) && value.length < 5) onChange(value + e.key);
      else if (e.key === 'Backspace') onChange(value.slice(0, -1));
      else if (e.key === 'Enter' && value) { e.preventDefault(); onSubmit(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [value, onChange, onSubmit, disabled]);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  return (
    <div className="mx-auto grid max-w-[320px] grid-cols-3 gap-2.5">
      {keys.map(k => (
        <button key={k} disabled={disabled || (k === 'ok' && !value)}
          onClick={() => (k === 'del' ? onChange(value.slice(0, -1)) : k === 'ok' ? onSubmit() : value.length < 5 && onChange(value + k))}
          className={`h-16 rounded-2xl font-display text-2xl font-bold transition active:scale-95 disabled:opacity-40 ${k === 'ok' ? 'bg-[#5AA9FF] text-void' : 'border border-line bg-white/[0.05] hover:bg-white/[0.1]'}`}>
          {k === 'del' ? <Delete className="mx-auto" /> : k === 'ok' ? 'OK' : k}
        </button>
      ))}
    </div>
  );
}

function Round({ floor, onExit }: { floor: number; onExit: () => void }) {
  const F = FLOORS[floor];
  const { progress, update, award } = useStore();
  const [problems] = useState<Problem[]>(() => Array.from({ length: ROUND }, F.gen));
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [tries, setTries] = useState(0);
  const [feedback, setFeedback] = useState<null | 'ok' | 'again' | 'show'>(null);
  const [correct, setCorrect] = useState(0);
  const done = i >= ROUND;
  const p = problems[Math.min(i, ROUND - 1)];

  const check = (v: number) => {
    if (feedback === 'ok' || feedback === 'show') return;
    if (v === p.answer) { setFeedback('ok'); if (tries === 0) setCorrect(c => c + 1); }
    else if (tries === 0) { setFeedback('again'); setTries(1); setVal(''); }
    else setFeedback('show');
  };
  const next = () => {
    setI(x => x + 1); setVal(''); setTries(0); setFeedback(null);
  };

  useEffect(() => {
    if (feedback !== 'ok' && feedback !== 'show') return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [feedback]);

  useEffect(() => {
    if (!done) return;
    const best = Math.max(progress.mathBest[F.id] ?? 0, correct);
    update(pp => ({ ...pp, mathBest: { ...pp.mathBest, [F.id]: best }, mathRounds: pp.mathRounds + 1 }));
    award(5 + correct * 4, `Kolo vo Veži čísel: ${correct}/${ROUND}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="panel mx-auto max-w-xl p-8 text-center">
      <div className="flex justify-center gap-2">{Array.from({ length: ROUND }, (_, k) => <Star key={k} size={36} fill={k < correct ? '#FFD166' : 'none'} color="#FFD166" />)}</div>
      <p className="mt-4 text-[22px] font-semibold">{correct >= 4 ? 'Ďalšie poschodie je odomknuté!' : 'Pekná práca! Na odomknutie ďalšieho poschodia treba 4 hviezdy – skús to kedykoľvek znova.'}</p>
      <p className="mt-2 text-mist">Mozog si zaslúži aj pauzu. Veža tu počká.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button className="btn-primary !bg-[#5AA9FF]" onClick={onExit}>Späť k veži</button>
      </div>
    </motion.div>
  );

  return (
    <div className="mx-auto max-w-xl">
      <button className="btn-ghost mb-4 !min-h-[44px] !rounded-full text-[15px]" onClick={onExit}><ArrowLeft size={18} /> Späť k veži</button>
      <div className="panel p-6 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#5AA9FF]">{F.name}</p>
          <div className="flex gap-1.5">{problems.map((_, k) => <span key={k} className={`h-2.5 w-2.5 rounded-full ${k < i ? 'bg-[#5AA9FF]' : k === i ? 'bg-ice' : 'bg-white/15'}`} />)}</div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}>
            <p className={`text-center font-semibold leading-snug ${p.text.length > 40 ? 'text-[21px]' : 'font-display text-[40px]'}`}>{p.text}</p>
            {p.choices ? (
              <div className="mt-6 grid grid-cols-3 gap-3">
                {p.choices.map((c, k) => (
                  <button key={k} onClick={() => check(k)} disabled={feedback === 'ok' || feedback === 'show'}
                    className={`h-20 rounded-2xl border font-display text-4xl font-black transition ${(feedback === 'ok' || feedback === 'show') && k === p.answer ? 'border-aurora bg-aurora/20' : 'border-line bg-white/[0.05] hover:bg-white/[0.1]'}`}>{c}</button>
                ))}
              </div>
            ) : (
              <>
                <div className="mx-auto my-6 grid h-20 max-w-[220px] place-items-center rounded-2xl border-2 border-[#5AA9FF66] bg-void/60 font-display text-4xl font-black">{val || <span className="text-mist/40">?</span>}</div>
                <Keypad value={val} onChange={setVal} onSubmit={() => check(Number(val))} disabled={feedback === 'ok' || feedback === 'show'} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 min-h-[56px]">
          {feedback === 'again' && <p className="text-center text-[17px] text-nova">Skoro! Skús to ešte raz – pokojne si to rozlož na menšie kroky.</p>}
          {(feedback === 'ok' || feedback === 'show') && (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
              <p className="text-[17px]">{feedback === 'ok' ? <span className="font-semibold text-aurora">Správne!</span> : <>Správna odpoveď je <b className="font-display">{p.choices ? p.choices[p.answer] : p.answer}</b>. Nabudúce to dáš.</>}</p>
              <button className="btn-primary !bg-[#5AA9FF]" onClick={next}>{i + 1 < ROUND ? 'Ďalšia úloha' : 'Výsledok'}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Riddles() {
  const { progress, update, award } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, number>>({});
  return (
    <div>
      <SectionTitle sub={`Hlavolamy na premýšľanie. Môžeš ich riešiť s niekým spolu. Vyriešené: ${progress.riddles.length} z ${RIDDLES.length}.`}>Hlavolamy</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {RIDDLES.map((r, n) => {
          const solved = progress.riddles.includes(r.id);
          const pk = picked[r.id];
          const isOpen = open === r.id;
          return (
            <div key={r.id} className={`panel-soft p-5 ${solved ? 'border-[#5AA9FF55]' : ''}`}>
              <button className="flex w-full items-start gap-3 text-left" onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display font-bold ${solved ? 'bg-[#5AA9FF] text-void' : 'bg-[#5AA9FF22] text-[#5AA9FF]'}`}>{solved ? '✓' : n + 1}</span>
                <span className="pt-1.5 text-[17px] font-medium leading-snug">{r.q}</span>
              </button>
              {isOpen && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {r.options.map((o, k) => {
                    const show = pk != null;
                    return <button key={k} disabled={show && pk === r.answer}
                      onClick={() => {
                        setPicked(s => ({ ...s, [r.id]: k }));
                        if (k === r.answer && !solved) { update(p => ({ ...p, riddles: [...p.riddles, r.id] })); award(15, 'Hlavolam vyriešený', 'riddle:' + r.id); }
                      }}
                      className={`min-h-[52px] rounded-xl border px-3 text-[16px] font-medium ${show && k === pk ? (k === r.answer ? 'border-aurora bg-aurora/15' : 'border-[#FF6F91] bg-[#FF6F91]/10') : 'border-line bg-white/[0.04] hover:bg-white/[0.08]'}`}>{o}</button>;
                  })}
                  {pk != null && <p className="col-span-2 mt-1 text-mist">{pk === r.answer ? <><b className="text-aurora">Áno! </b>{r.why}</> : 'Hmm, ešte nie. Premysli si to a skús inú možnosť.'}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Tower() {
  const [tab, setTab] = useState<Tab>('veza');
  const [playing, setPlaying] = useState<number | null>(null);
  const { progress } = useStore();
  const crystal = useCrystal('veza');
  let unlocked = 1;
  for (let k = 0; k < FLOORS.length - 1; k++) if ((progress.mathBest[FLOORS[k].id] ?? 0) >= 4) unlocked = k + 2; else break;

  const scene = (
    <div className="relative mx-auto min-h-[260px] max-w-[1240px] px-4 pb-8 pt-6 sm:px-6">
      <SceneTitle world={W} eyebrow="Martinova veža">Šesť poschodí plných úloh. Za 4 hviezdy z 5 sa rozsvieti ďalšie. Nikto ťa nenaháňa.</SceneTitle>
      <TowerArt unlocked={unlocked} crystal={crystal} />
      <div className="md:hidden"><Crystal found={crystal.found} onFind={crystal.collect} className="right-6 top-4" size={18} /></div>
    </div>
  );

  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={t => { setTab(t); setPlaying(null); }} tabs={[{ id: 'veza', label: 'Poschodia veže' }, { id: 'hlavolamy', label: 'Hlavolamy' }]}>
      {tab === 'veza' && (playing != null ? <Round key={playing} floor={playing} onExit={() => setPlaying(null)} /> : (
        <div className="mx-auto flex max-w-3xl flex-col-reverse gap-3">
          {FLOORS.map((f, k) => {
            const open = k < unlocked;
            const best = progress.mathBest[f.id] ?? 0;
            return (
              <motion.button key={f.id} disabled={!open} onClick={() => setPlaying(k)} whileHover={open ? { x: 6 } : {}}
                className={`flex items-center gap-4 rounded-3xl border p-4 text-left sm:p-5 ${open ? 'border-[#5AA9FF44] bg-gradient-to-r from-[#5AA9FF1f] to-transparent hover:from-[#5AA9FF33]' : 'border-line bg-white/[0.02] opacity-60'}`}
                style={{ marginInline: `${k * 1.2}%` }}>
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-black ${open ? 'bg-[#5AA9FF] text-void' : 'bg-white/10 text-mist'}`}>{open ? k + 1 : <Lock size={20} />}</span>
                <span className="flex-1">
                  <span className="block font-display text-[16px] font-bold leading-tight sm:text-[18px]">{f.name}</span>
                  <span className="block text-mist">{f.desc}</span>
                </span>
                <span className="hidden gap-0.5 sm:flex">{Array.from({ length: ROUND }, (_, s) => <Star key={s} size={18} fill={s < best ? '#FFD166' : 'none'} color={s < best ? '#FFD166' : '#9AA6C866'} />)}</span>
              </motion.button>
            );
          })}
        </div>
      ))}
      {tab === 'hlavolamy' && <Riddles />}
      {tab === 'veza' && playing == null && <p className="mx-auto mt-6 flex max-w-3xl items-center gap-2 text-[14px] text-mist"><Puzzle size={16} /> Tip: chyba nie je prehra. Pri prvej chybe máš vždy ešte jeden pokus.</p>}
    </WorldShell>
  );
}
