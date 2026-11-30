import { motion } from 'framer-motion';
import { Gem, Lock } from 'lucide-react';
import { Helmet, ICONS, PATCH_KEYS, XPBar, SectionTitle } from '../components/ui';
import { BADGES, levelOf, LEVELS } from '../lib/game';
import { useStore } from '../lib/store';
import { WORLDS } from '../data/worlds';
import { go } from '../lib/router';
import { DailyCard, WORLD_ICONS } from './Home';

const SUITS = ['#3FF0C9', '#FF8A3D', '#9B8CFF', '#FF6F91', '#5AA9FF', '#FFC53D', '#EAF0FF'];
const VISORS = ['#FF8A3D', '#3FF0C9', '#5AA9FF', '#FFD166', '#FF6F91', '#9B8CFF'];

export default function Bridge() {
  const { progress, update, ownItems } = useStore();
  const lv = levelOf(progress.xp);
  const a = progress.avatar;
  const setA = (patch: Partial<typeof a>) => update(p => ({ ...p, avatar: { ...p.avatar, ...patch } }));
  const earned = BADGES.filter(b => b.test(progress, ownItems));

  return (
    <motion.main initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto max-w-[1240px] px-4 pb-24 pt-8 sm:px-6">
      <section className="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div className="relative mx-auto">
          <div className="absolute inset-0 -z-10 rounded-full blur-3xl" style={{ background: a.suit + '44' }} />
          <motion.div className="animate-floaty"><Helmet avatar={a} size={220} /></motion.div>
        </div>
        <div>
          <p className="text-[15px] font-semibold text-aurora">Veliteľský mostík</p>
          <h1 className="mt-1 text-[38px] font-black leading-[1.05] sm:text-[52px]">Veliteľ Martin</h1>
          <p className="mt-2 text-[19px] text-mist">Úroveň {lv.level} · {lv.title}</p>
          <div className="mt-5 max-w-xl"><XPBar /></div>
          {lv.next && <p className="mt-2 text-[14px] text-mist">Ďalšia hodnosť: <b className="text-ice">{lv.next.title}</b>. XP prídu samé – stačí objavovať a tvoriť.</p>}
        </div>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="panel p-6">
          <h2 className="text-xl font-bold">Môj skafander</h2>
          <p className="label mt-4">Farba skafandra</p>
          <div className="flex flex-wrap gap-2">{SUITS.map(c => <button key={c} aria-label={'Skafander ' + c} onClick={() => setA({ suit: c })} className="h-12 w-12 rounded-2xl border-2 transition hover:scale-105" style={{ background: c, borderColor: a.suit === c ? '#fff' : 'transparent' }} />)}</div>
          <p className="label mt-4">Farba hľadí</p>
          <div className="flex flex-wrap gap-2">{VISORS.map(c => <button key={c} aria-label={'Hľadí ' + c} onClick={() => setA({ visor: c })} className="h-12 w-12 rounded-full border-2 transition hover:scale-105" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${c} 35%, #060914)`, borderColor: a.visor === c ? '#fff' : 'transparent' }} />)}</div>
          <p className="label mt-4">Nášivka</p>
          <div className="flex flex-wrap gap-2">{PATCH_KEYS.map(k => { const I = ICONS[k]; return <button key={k} aria-label={'Nášivka ' + k} onClick={() => setA({ patch: k })} className={`grid h-12 w-12 place-items-center rounded-2xl border ${a.patch === k ? 'border-aurora bg-aurora/15 text-aurora' : 'border-line text-mist'}`}><I size={22} /></button>; })}</div>
        </div>
        <div className="panel p-6">
          <h2 className="text-xl font-bold">Hviezdne kryštály <span className="text-[#c9bcff]">{progress.crystals.length}/6</span></h2>
          <p className="mt-1 text-mist">V každom svete je jeden ukrytý. Hľadaj trblietky.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {WORLDS.map(w => {
              const got = progress.crystals.includes(w.id);
              const I = WORLD_ICONS[w.id];
              return (
                <button key={w.id} onClick={() => go(w.id)} className={`rounded-2xl border p-3 text-left transition hover:bg-white/[0.05] ${got ? 'border-[#9B8CFF66] bg-[#9B8CFF14]' : 'border-dashed border-line'}`}>
                  <div className="flex items-center justify-between"><I size={18} color={w.color} />{got ? <Gem size={20} color="#c9bcff" className="crystal-glint" /> : <Lock size={16} className="text-mist/60" />}</div>
                  <p className="mt-2 text-[14px] font-semibold">{w.short}</p>
                  <p className="text-[12px] leading-snug text-mist">{got ? 'Nájdený!' : w.crystalHint}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle sub="Odznaky sú za zvedavosť, tvorbu a odvahu skúšať. Nie sú za rýchlosť.">Odznaky <span className="text-nova">{earned.length}/{BADGES.length}</span></SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BADGES.map(b => {
            const got = earned.includes(b);
            const I = ICONS[b.icon];
            return (
              <div key={b.id} className={`rounded-3xl border p-4 text-center ${got ? 'border-nova/40 bg-gradient-to-b from-nova/10 to-transparent' : 'border-line bg-white/[0.02]'}`}>
                <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${got ? 'bg-nova text-void shadow-[0_0_30px_-6px_#FFD166]' : 'bg-white/5 text-mist/50'}`}><I size={28} /></span>
                <p className={`mt-3 font-display text-[14px] font-bold ${got ? '' : 'text-mist'}`}>{b.name}</p>
                <p className="mt-1 text-[13px] leading-snug text-mist">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        <DailyCard />
        <div className="panel p-6">
          <h2 className="text-xl font-bold">Lodný denník</h2>
          {progress.log.length === 0 ? <p className="mt-3 text-mist">Zatiaľ prázdny. Každý objav sa sem zapíše.</p> : (
            <ul className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-2">
              {progress.log.slice(0, 20).map((l, i) => (
                <li key={i} className="flex items-center justify-between gap-3 border-b border-line/50 py-2 text-[15px]">
                  <span>{l.text}</span><span className="shrink-0 font-display text-[13px] font-bold text-aurora">+{l.xp}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-bold">Hodnosti</h2>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {LEVELS.map((l, i) => (
            <div key={l.title} className={`shrink-0 rounded-2xl border px-4 py-3 ${i + 1 === lv.level ? 'border-aurora bg-aurora/10' : i + 1 < lv.level ? 'border-line' : 'border-dashed border-line opacity-60'}`}>
              <p className="text-[12px] text-mist">{l.xp} XP</p><p className="whitespace-nowrap font-semibold">{l.title}</p>
            </div>
          ))}
        </div>
      </section>
    </motion.main>
  );
}
