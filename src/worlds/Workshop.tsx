import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { Check, Dices, Plus, Trash2 } from 'lucide-react';
import { WorldShell, SceneTitle, Lightbox } from '../components/Shell';
import { Crystal, DemoTag, Empty, SectionTitle } from '../components/ui';
import { worldById } from '../data/worlds';
import { LEGO_REELS } from '../data/challenges';
import { useCrystal, useStore } from '../lib/store';
import { uid } from '../lib/db';

const W = worldById('dielna')!;
type Tab = 'vystava' | 'vyzvy';

function Brick({ c, w = 2, className = '' }: { c: string; w?: number; className?: string }) {
  return (
    <span className={`relative inline-block rounded-[6px] ${className}`} style={{ width: w * 34, height: 30, background: c, boxShadow: 'inset 0 -6px 0 #00000033, inset 0 3px 0 #ffffff44' }}>
      {Array.from({ length: w }, (_, i) => <span key={i} className="absolute -top-[7px] h-[8px] w-[16px] rounded-[3px]" style={{ left: 9 + i * 34, background: c, boxShadow: 'inset 0 2px 0 #ffffff55' }} />)}
    </span>
  );
}

function BrickScene({ crystal }: { crystal: ReturnType<typeof useCrystal> }) {
  const rows: [string, number][][] = [
    [['#FFC53D', 2], ['#5AA9FF', 3]],
    [['#FF6F91', 3], ['#3FE0B5', 2]],
    [['#FF8A4C', 2], ['#9B8CFF', 2], ['#FFC53D', 1]],
    [['#5AA9FF', 4], ['#FF6F91', 1]],
  ];
  return (
    <div className="absolute bottom-6 right-6 hidden flex-col items-end gap-[6px] md:flex" aria-hidden>
      <div className="relative mr-10 flex gap-[3px]">
        <Brick c="#eaf0ff" w={1} />
        <span className="pointer-events-auto relative"><Crystal found={crystal.found} onFind={crystal.collect} className="-left-2 -top-10" size={22} /></span>
      </div>
      {rows.map((r, i) => (
        <motion.div key={i} className="flex gap-[3px]" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 - i * 0.1, type: 'spring' }}>
          {r.map(([c, w], j) => <Brick key={j} c={c} w={w} />)}
        </motion.div>
      ))}
    </div>
  );
}

function Reel({ items, value, spinning, color }: { items: string[]; value: string; spinning: boolean; color: string }) {
  return (
    <div className="relative h-[92px] overflow-hidden rounded-2xl border border-line bg-void/70">
      <motion.div key={spinning ? 'spin' : value} className="flex h-full items-center justify-center px-4 text-center text-[17px] font-semibold leading-snug sm:text-[18px]"
        initial={{ y: spinning ? 0 : -40, opacity: spinning ? 1 : 0 }} animate={{ y: 0, opacity: 1 }} style={{ color }}>
        {spinning ? <motion.span animate={{ y: [-30, 30] }} transition={{ repeat: Infinity, duration: 0.18 }} className="blur-[1px]">{items[Math.floor(Math.random() * items.length)]}</motion.span> : value}
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-void to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-void to-transparent" />
    </div>
  );
}

function Challenges() {
  const { progress, update, award } = useStore();
  const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
  const [cur, setCur] = useState(() => ({ what: pick(LEGO_REELS.what), twist: pick(LEGO_REELS.twist), bonus: pick(LEGO_REELS.bonus) }));
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<number>();
  const spin = () => {
    setSpinning(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setCur({ what: pick(LEGO_REELS.what), twist: pick(LEGO_REELS.twist), bonus: pick(LEGO_REELS.bonus) }); setSpinning(false); }, 900);
  };
  const text = `Postav ${cur.what} ${cur.twist}. ${cur.bonus}`;
  const accept = () => {
    update(p => ({ ...p, legoChallenges: [{ id: uid(), text, done: false, createdAt: Date.now() }, ...p.legoChallenges] }));
  };
  const done = (id: string) => {
    update(p => ({ ...p, legoChallenges: p.legoChallenges.map(c => (c.id === id ? { ...c, done: true } : c)) }));
    award(20, 'Staviteľská výzva splnená', 'lego:' + id);
  };
  const remove = (id: string) => update(p => ({ ...p, legoChallenges: p.legoChallenges.filter(c => c.id !== id) }));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-6">
        <SectionTitle sub="Zatoč a dostaneš zadanie. Nepáči sa ti? Zatoč znova. Hodiny nebežia.">Generátor výziev</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          <Reel items={LEGO_REELS.what} value={cur.what} spinning={spinning} color="#FFC53D" />
          <Reel items={LEGO_REELS.twist} value={cur.twist} spinning={spinning} color="#FF8A4C" />
          <Reel items={LEGO_REELS.bonus} value={cur.bonus} spinning={spinning} color="#3FE0B5" />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn !bg-[#FFC53D] text-void" onClick={spin} disabled={spinning}><Dices size={20} /> Zatočiť</button>
          <button className="btn-ghost" onClick={accept} disabled={spinning}><Plus size={18} /> Prijať výzvu</button>
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xl font-bold">Moje výzvy</h3>
        {progress.legoChallenges.length === 0 ? <Empty>Prijmi prvú výzvu – objaví sa tu.</Empty> : (
          <ul className="space-y-3">
            {progress.legoChallenges.map(c => (
              <motion.li layout key={c.id} className={`panel-soft flex items-start gap-3 p-4 ${c.done ? 'opacity-70' : ''}`}>
                <button onClick={() => !c.done && done(c.id)} aria-label={c.done ? 'Splnené' : 'Označiť ako postavené'}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 ${c.done ? 'border-aurora bg-aurora text-void' : 'border-[#FFC53D] text-[#FFC53D] hover:bg-[#FFC53D22]'}`}>
                  <Check size={20} />
                </button>
                <p className={`flex-1 pt-2 leading-snug ${c.done ? 'line-through decoration-aurora/60' : ''}`}>{c.text}</p>
                <button onClick={() => remove(c.id)} className="rounded-lg p-2 text-mist hover:text-ice" aria-label="Odstrániť výzvu"><Trash2 size={17} /></button>
              </motion.li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[13px] text-mist">Postavil si niečo, na čo si hrdý? Nech to rodič odfotí a pridá na výstavu.</p>
      </div>
    </div>
  );
}

export default function Workshop() {
  const [tab, setTab] = useState<Tab>('vystava');
  const [lb, setLb] = useState<number | null>(null);
  const { items } = useStore();
  const crystal = useCrystal('dielna');
  const builds = items.filter(i => i.kind === 'lego');
  const pieces = builds.filter(b => !b.demo).reduce((s, b) => s + (b.pieces ?? 0), 0);

  const scene = (
    <div className="relative mx-auto min-h-[240px] max-w-[1240px] px-4 pb-8 pt-6 sm:px-6">
      <SceneTitle world={W} eyebrow="Martinova dielňa">Digitálna výstava Martinových stavieb a výzvy na ďalšie.</SceneTitle>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="chip">Stavby na výstave: {builds.filter(b => !b.demo).length}</span>
        {pieces > 0 && <span className="chip">Kociek spolu: {pieces.toLocaleString('sk')}</span>}
      </div>
      <BrickScene crystal={crystal} />
      <div className="md:hidden"><Crystal found={crystal.found} onFind={crystal.collect} className="bottom-4 right-6" size={18} /></div>
    </div>
  );

  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={setTab} tabs={[{ id: 'vystava', label: 'Výstava stavieb' }, { id: 'vyzvy', label: 'Staviteľské výzvy' }]}>
      {tab === 'vystava' && (
        <div>
          <SectionTitle sub="Každá stavba má svoj podstavec. Fotky pridáva rodič.">Výstava</SectionTitle>
          {builds.length === 0 ? <Empty>Výstava čaká na prvú stavbu.</Empty> : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {builds.map((b, i) => (
                <motion.button key={b.id} whileHover={{ y: -6 }} onClick={() => setLb(i)} className="group text-left focus-visible:outline-none">
                  <div className="relative overflow-hidden rounded-t-3xl border border-b-0 border-line bg-gradient-to-b from-[#1b2550] to-hull">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(60%_100%_at_50%_0%,#FFC53D33,transparent)]" />
                    {b.image && <img src={b.image} alt={b.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />}
                    {b.demo && <DemoTag className="absolute left-3 top-3" />}
                  </div>
                  <div className="rounded-b-3xl border border-line bg-[#FFC53D] px-5 py-3 text-void">
                    <p className="font-display text-[16px] font-bold">{b.title}</p>
                    <p className="text-[14px] font-medium opacity-75">{b.pieces ? `${b.pieces} kociek` : 'LEGO stavba'}{b.date ? ` · ${b.date}` : ''}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
          <Lightbox items={builds} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
        </div>
      )}
      {tab === 'vyzvy' && <Challenges />}
    </WorldShell>
  );
}
