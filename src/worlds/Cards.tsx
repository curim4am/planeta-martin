import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Droplets, Eye, Flame, Heart, Leaf, Moon, Plus, RotateCcw, Shield, Sparkles, Star, Swords, Trash2, Zap, Circle, type LucideIcon } from 'lucide-react';
import { WorldShell, SceneTitle } from '../components/Shell';
import { Crystal, DemoTag, Empty, SectionTitle } from '../components/ui';
import { worldById } from '../data/worlds';
import { POKE_QUIZ, type Q } from '../data/quiz';
import { useCrystal, useStore } from '../lib/store';
import type { Element, Item } from '../lib/types';

const W = worldById('karty')!;
type Tab = 'album' | 'pridat' | 'kviz';

export const ELEMENTS: Record<Element, { name: string; color: string; dark: string; icon: LucideIcon }> = {
  trava: { name: 'Tráva', color: '#7ED957', dark: '#2f7a2a', icon: Leaf },
  ohen: { name: 'Oheň', color: '#FF8A3D', dark: '#a63a12', icon: Flame },
  voda: { name: 'Voda', color: '#5AA9FF', dark: '#1d4fa8', icon: Droplets },
  elektrina: { name: 'Elektrina', color: '#FFD166', dark: '#a37a00', icon: Zap },
  psychika: { name: 'Psychika', color: '#D78BFF', dark: '#6b2a99', icon: Eye },
  boj: { name: 'Boj', color: '#E0784B', dark: '#7a3015', icon: Swords },
  tma: { name: 'Tma', color: '#6E7BA8', dark: '#232a45', icon: Moon },
  kov: { name: 'Kov', color: '#B8C4D9', dark: '#55617a', icon: Shield },
  drak: { name: 'Drak', color: '#C9A94B', dark: '#6b5615', icon: Sparkles },
  normal: { name: 'Normál', color: '#E8E1D3', dark: '#7a7363', icon: Circle },
};

function CardBack() {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden rounded-[18px] border-4 border-[#1b2550] bg-[radial-gradient(circle_at_50%_40%,#2a3a7a,#0b1024)]" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
      <svg viewBox="0 0 100 140" className="h-full w-full opacity-90">
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 37) % 100} cy={(i * 53) % 140} r={(i % 3) * 0.5 + 0.5} fill="#fff" opacity=".6" />)}
        <circle cx="50" cy="70" r="22" fill="none" stroke="#3FE0B5" strokeWidth="2" />
        <path d="M40 78 V62 L50 71 L60 62 V78" stroke="#3FE0B5" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <ellipse cx="50" cy="70" rx="34" ry="9" fill="none" stroke="#FF8A3D" strokeWidth="1.5" transform="rotate(-15 50 70)" />
      </svg>
    </div>
  );
}

export function TradingCard({ it, onFav, onDelete }: { it: Item; onFav?: () => void; onDelete?: () => void }) {
  const [flip, setFlip] = useState(false);
  const el = ELEMENTS[it.element ?? 'normal'];
  const I = el.icon;
  return (
    <div className="group" style={{ perspective: 1000 }}>
      <motion.div className="relative aspect-[5/7] w-full cursor-pointer" style={{ transformStyle: 'preserve-3d' }} animate={{ rotateY: flip ? 180 : 0 }}
        transition={{ type: 'spring', damping: 18 }} onClick={() => setFlip(f => !f)} whileHover={{ rotateX: 4, rotateZ: -1 }}>
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[18px] p-[7px]" style={{ backfaceVisibility: 'hidden', background: `linear-gradient(150deg, ${el.color}, ${el.dark})`, boxShadow: `0 20px 40px -18px ${el.color}` }}>
          <div className="flex items-center justify-between px-1.5 pb-1 pt-0.5 text-void">
            <span className="truncate font-display text-[14px] font-bold">{it.title}</span>
            <span className="flex shrink-0 items-center gap-1 text-[13px] font-bold"><span className="text-[10px]">HP</span>{it.hp ?? '–'}<I size={15} /></span>
          </div>
          <div className="relative flex-1 overflow-hidden rounded-[10px] border-2 border-white/60 bg-void/80">
            {it.image ? <img src={it.image} alt="" className="h-full w-full object-cover" /> : (
              <div className="grid h-full place-items-center" style={{ background: `radial-gradient(circle at 50% 45%, ${el.color}66, transparent 65%)` }}>
                <I size={56} color={el.color} strokeWidth={1.5} />
              </div>
            )}
            {/* holografický lesk */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute inset-y-0 w-1/3 -skew-x-12 bg-white/20 opacity-0 transition group-hover:opacity-100" style={{ animation: 'shimmer 1.6s ease-in-out infinite' }} /></div>
            {it.demo && <DemoTag className="absolute left-1.5 top-1.5" />}
          </div>
          <div className="flex items-center justify-between px-1.5 pt-1.5 text-void">
            <span className="text-[12px] font-bold">{el.name}</span>
            <span className="flex">{Array.from({ length: it.rarity ?? 1 }, (_, i) => <Star key={i} size={13} fill="currentColor" />)}</span>
          </div>
        </div>
        <CardBack />
      </motion.div>
      {(onFav || onDelete) && (
        <div className="mt-2 flex justify-center gap-1">
          {onFav && <button onClick={onFav} className="rounded-lg p-2.5 text-mist hover:text-ice" aria-label={it.favorite ? 'Odobrať z obľúbených' : 'Obľúbená'}><Heart size={18} fill={it.favorite ? '#FF6F91' : 'none'} color={it.favorite ? '#FF6F91' : 'currentColor'} /></button>}
          {onDelete && <button onClick={onDelete} className="rounded-lg p-2.5 text-mist hover:text-ice" aria-label="Zmazať kartu"><Trash2 size={18} /></button>}
        </div>
      )}
    </div>
  );
}

function Album() {
  const { items, patchItem, removeItem } = useStore();
  const [f, setF] = useState<Element | 'vsetko' | 'oblubene'>('vsetko');
  const cards = items.filter(i => i.kind === 'card');
  const shown = cards.filter(c => f === 'vsetko' || (f === 'oblubene' ? c.favorite : c.element === f));
  const counts = useMemo(() => {
    const m: Partial<Record<Element, number>> = {};
    cards.filter(c => !c.demo).forEach(c => { const e = c.element ?? 'normal'; m[e] = (m[e] ?? 0) + 1; });
    return m;
  }, [cards]);
  const ownCount = cards.filter(c => !c.demo).length;
  const top = (Object.entries(counts) as [Element, number][]).sort((a, b) => b[1] - a[1])[0];

  return (
    <div>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="panel-soft p-4"><p className="text-sm text-mist">Kartičiek v albume</p><p className="font-display text-3xl font-black">{ownCount}</p></div>
        <div className="panel-soft p-4"><p className="text-sm text-mist">Najviac mám typu</p><p className="font-display text-2xl font-black" style={{ color: top ? ELEMENTS[top[0]].color : undefined }}>{top ? `${ELEMENTS[top[0]].name} (${top[1]})` : '–'}</p></div>
        <div className="panel-soft p-4"><p className="text-sm text-mist">Obľúbené</p><p className="font-display text-3xl font-black text-[#FF6F91]">{cards.filter(c => c.favorite && !c.demo).length}</p></div>
      </div>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        <button className="pill shrink-0 border-line" aria-pressed={f === 'vsetko'} onClick={() => setF('vsetko')}>Všetky</button>
        <button className="pill shrink-0 border-line" aria-pressed={f === 'oblubene'} onClick={() => setF('oblubene')}><Heart size={15} /> Obľúbené</button>
        {(Object.keys(ELEMENTS) as Element[]).map(e => {
          const I = ELEMENTS[e].icon;
          return <button key={e} className="pill shrink-0 border-line" aria-pressed={f === e} onClick={() => setF(e)}><I size={15} color={ELEMENTS[e].color} />{ELEMENTS[e].name}{counts[e] ? ` · ${counts[e]}` : ''}</button>;
        })}
      </div>
      {shown.length === 0 ? <Empty>V tejto časti albumu zatiaľ nič nie je.</Empty> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {shown.map(c => <TradingCard key={c.id} it={c} onFav={c.demo ? undefined : () => patchItem(c.id, { favorite: !c.favorite })} onDelete={c.demo ? undefined : () => removeItem(c.id)} />)}
        </div>
      )}
      <p className="mt-6 text-[13px] text-mist">Karty v albume sú Martinov vlastný záznam. Rámik kariet je navrhnutý pre Planétu Martin – nie je to oficiálny dizajn. Kliknutím kartu otočíš.</p>
    </div>
  );
}

function AddCard({ done }: { done: () => void }) {
  const { addItem, award } = useStore();
  const [f, setF] = useState<{ title: string; element: Element; hp: string; rarity: 1 | 2 | 3 }>({ title: '', element: 'elektrina', hp: '', rarity: 1 });
  const preview: Item = { id: 'preview', kind: 'card', createdAt: 0, title: f.title || 'Meno karty', element: f.element, hp: Number(f.hp) || undefined, rarity: f.rarity };
  const save = async () => {
    await addItem({ kind: 'card', title: f.title.trim(), element: f.element, hp: Number(f.hp) || undefined, rarity: f.rarity });
    award(5, 'Nová karta v albume');
    setF({ ...f, title: '', hp: '' }); done();
  };
  return (
    <div className="grid items-start gap-8 md:grid-cols-[1fr_260px]">
      <div className="panel space-y-5 p-6">
        <SectionTitle sub="Zapíš si kartičku, ktorú máš. Fotku karty môže pridať rodič.">Nová karta do albumu</SectionTitle>
        <div><label className="label" htmlFor="c-n">Meno Pokémona na karte</label><input id="c-n" className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></div>
        <div>
          <p className="label">Typ</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(Object.keys(ELEMENTS) as Element[]).map(e => {
              const I = ELEMENTS[e].icon;
              return <button key={e} onClick={() => setF({ ...f, element: e })} aria-pressed={f.element === e}
                className={`flex min-h-[48px] items-center gap-2 rounded-2xl border px-3 text-[15px] font-semibold ${f.element === e ? 'bg-white/10' : 'border-line bg-white/[0.03]'}`}
                style={f.element === e ? { borderColor: ELEMENTS[e].color } : undefined}><I size={17} color={ELEMENTS[e].color} />{ELEMENTS[e].name}</button>;
            })}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="c-hp">HP (životy)</label><input id="c-hp" inputMode="numeric" className="input" value={f.hp} onChange={e => setF({ ...f, hp: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></div>
          <div>
            <p className="label">Vzácnosť</p>
            <div className="flex gap-2">{([1, 2, 3] as const).map(r => (
              <button key={r} onClick={() => setF({ ...f, rarity: r })} aria-pressed={f.rarity === r} aria-label={`${r} hviezdy`}
                className={`flex min-h-[48px] flex-1 items-center justify-center rounded-2xl border ${f.rarity === r ? 'border-nova bg-nova/10 text-nova' : 'border-line text-mist'}`}>
                {Array.from({ length: r }, (_, i) => <Star key={i} size={15} fill="currentColor" />)}
              </button>))}
            </div>
          </div>
        </div>
        <button className="btn-primary" onClick={save} disabled={!f.title.trim()}><Plus size={18} /> Pridať do albumu</button>
      </div>
      <div className="mx-auto w-[220px]"><p className="label text-center">Náhľad</p><TradingCard it={preview} /></div>
    </div>
  );
}

function Quiz() {
  const { progress, update, award } = useStore();
  const draw = () => [...POKE_QUIZ].sort(() => Math.random() - 0.5).slice(0, 6);
  const [set, setSet] = useState<Q[]>(draw);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = set[i];
  const finished = i >= set.length;

  const answer = (k: number) => {
    if (picked != null) return;
    setPicked(k);
    if (k === q.answer) {
      setScore(s => s + 1);
      if (!progress.quizCorrect.includes(q.id)) {
        update(p => ({ ...p, quizCorrect: [...p.quizCorrect, q.id] }));
        award(5, 'Správna odpoveď v kvíze', 'quiz:' + q.id);
      }
    }
  };
  const next = () => { setPicked(null); setI(x => x + 1); };
  const again = () => { setSet(draw()); setI(0); setScore(0); setPicked(null); };

  return (
    <div className="mx-auto max-w-2xl">
      <SectionTitle sub={`Na 6 otázok, bez časomiery. Zatiaľ si správne zodpovedal ${progress.quizCorrect.length} z ${POKE_QUIZ.length} rôznych otázok.`}>Pokémon kvíz</SectionTitle>
      <AnimatePresence mode="wait">
        {finished ? (
          <motion.div key="end" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="panel p-8 text-center">
            <p className="font-display text-6xl font-black text-[#3FE0B5]">{score}/{set.length}</p>
            <p className="mt-3 text-[19px]">{score >= 5 ? 'Výborne, kartový expert!' : score >= 3 ? 'Pekne! Niečo nové si sa naučil.' : 'Dobrý pokus – teraz vieš o pár vecí viac.'}</p>
            <button className="btn-primary mt-6" onClick={again}><RotateCcw size={18} /> Nové otázky</button>
          </motion.div>
        ) : (
          <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="panel p-6 sm:p-8">
            <div className="mb-4 flex gap-1.5">{set.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < i ? 'bg-[#3FE0B5]' : k === i ? 'bg-ice' : 'bg-white/10'}`} />)}</div>
            <p className="text-sm text-mist">Otázka {i + 1} z {set.length}</p>
            <h3 className="mt-1 font-sans text-[22px] font-semibold leading-snug">{q.q}</h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {q.options.map((o, k) => {
                const state = picked == null ? '' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim';
                return (
                  <motion.button key={k} onClick={() => answer(k)} whileTap={{ scale: 0.97 }} animate={state === 'wrong' ? { x: [0, -8, 8, -4, 0] } : {}}
                    className={`min-h-[60px] rounded-2xl border px-4 text-left text-[17px] font-medium transition ${state === 'right' ? 'border-[#3FE0B5] bg-[#3FE0B5]/20' : state === 'wrong' ? 'border-[#FF6F91] bg-[#FF6F91]/15' : state === 'dim' ? 'border-line opacity-50' : 'border-line bg-white/[0.04] hover:bg-white/[0.08]'}`}>
                    {o}
                  </motion.button>
                );
              })}
            </div>
            {picked != null && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-mist"><span className="font-semibold text-ice">{picked === q.answer ? 'Správne! ' : 'Nevadí. '}</span>{q.why}</p>
                <button className="btn-primary shrink-0" onClick={next}>{i + 1 < set.length ? 'Ďalšia' : 'Výsledok'}</button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MysteryCard({ crystal }: { crystal: ReturnType<typeof useCrystal> }) {
  const [flip, setFlip] = useState(false);
  return (
    <div className="absolute bottom-4 right-6 hidden md:block" style={{ perspective: 800 }}>
      <motion.button aria-label="Tajomná karta" onClick={() => setFlip(true)} animate={{ rotateY: flip ? 180 : 0, rotateZ: flip ? 0 : 8 }} transition={{ type: 'spring', damping: 16 }}
        className="relative h-[168px] w-[120px]" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 grid place-items-center rounded-2xl border-4 border-[#1b2550] bg-[radial-gradient(circle,#2a3a7a,#0b1024)] text-[40px] font-black text-[#3FE0B5]" style={{ backfaceVisibility: 'hidden' }}>?</div>
        <div className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-[#c9bcff] to-[#6c5cff]" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          {crystal.found ? <span className="px-2 text-center text-sm font-semibold text-void">Kryštál už máš</span> : <span className="relative h-12 w-12"><Crystal found={false} onFind={crystal.collect} className="-left-2 -top-2" size={34} /></span>}
        </div>
      </motion.button>
    </div>
  );
}

export default function Cards() {
  const [tab, setTab] = useState<Tab>('album');
  const crystal = useCrystal('karty');
  const { items } = useStore();
  const fan = items.filter(i => i.kind === 'card').slice(0, 3);
  const scene = (
    <div className="relative mx-auto min-h-[240px] max-w-[1240px] px-4 pb-8 pt-6 sm:px-6">
      <SceneTitle world={W} eyebrow="Martinova zbierka">Album Pokémon kartičiek, ktoré Martin zbiera – a kvíz pre skutočných trénerov.</SceneTitle>
      <div className="pointer-events-none absolute bottom-6 right-[190px] hidden w-[300px] lg:block">
        <div className="relative h-[180px]">
          {fan.map((c, k) => (
            <div key={c.id} className="absolute bottom-0 left-1/2 w-[160px]" style={{ transform: `translateX(-50%) rotate(${(k - 1) * 14}deg) translateY(${k === 1 ? -10 : 0}px) scale(.7)`, transformOrigin: '50% 120%' }}>
              <TradingCard it={c} />
            </div>
          ))}
        </div>
      </div>
      <MysteryCard crystal={crystal} />
      <div className="md:hidden"><Crystal found={crystal.found} onFind={crystal.collect} className="right-6 top-4" size={18} /></div>
    </div>
  );
  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={setTab} tabs={[{ id: 'album', label: 'Album' }, { id: 'pridat', label: 'Pridať kartu' }, { id: 'kviz', label: 'Kvíz' }]}>
      {tab === 'album' && <Album />}
      {tab === 'pridat' && <AddCard done={() => setTab('album')} />}
      {tab === 'kviz' && <Quiz />}
    </WorldShell>
  );
}
