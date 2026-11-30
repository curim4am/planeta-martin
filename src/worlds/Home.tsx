import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Blocks, Calculator, Check, Layers, Mountain, Palette, Telescope, type LucideIcon } from 'lucide-react';
import { WORLDS, type WorldId } from '../data/worlds';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { today } from '../lib/game';
import { dailyFor } from '../data/challenges';
import { ICONS, XPBar, DemoTag } from '../components/ui';

export const WORLD_ICONS: Record<WorldId, LucideIcon> = {
  galaxia: Telescope, atelier: Palette, dielna: Blocks, karty: Layers, veza: Calculator, expedicie: Mountain,
};

/** Martinova planéta – ručne skladaná z vrstiev. */
function Planet() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="pl-body" cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor="#7ff5dd" />
          <stop offset=".35" stopColor="#1fa7a8" />
          <stop offset=".75" stopColor="#173a7a" />
          <stop offset="1" stopColor="#0b1534" />
        </radialGradient>
        <radialGradient id="pl-atmo" cx="50%" cy="50%" r="50%">
          <stop offset=".78" stopColor="#3FF0C9" stopOpacity="0" />
          <stop offset=".9" stopColor="#3FF0C9" stopOpacity=".35" />
          <stop offset="1" stopColor="#3FF0C9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-shade" cx="70%" cy="72%" r="70%">
          <stop offset=".3" stopColor="#060914" stopOpacity="0" />
          <stop offset="1" stopColor="#060914" stopOpacity=".85" />
        </radialGradient>
        <clipPath id="pl-clip"><circle cx="200" cy="200" r="150" /></clipPath>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#pl-atmo)" />
      <g clipPath="url(#pl-clip)">
        <circle cx="200" cy="200" r="150" fill="url(#pl-body)" />
        <g className="animate-spin-slow" style={{ transformOrigin: '200px 200px', animationDuration: '240s' }}>
          {/* kontinenty Martinovho sveta */}
          <path d="M120 120 q30 -30 70 -10 q30 15 20 45 q-10 25 -45 20 q-30 -5 -45 -25z" fill="#ffd7a8" opacity=".9" />
          <path d="M130 118 l14 -24 l12 18 l10 -14 l16 24z" fill="#ffffff" />
          <path d="M240 210 q40 -20 70 10 q15 25 -10 45 q-35 20 -60 0 q-20 -25 0 -55z" fill="#ff8a4c" opacity=".85" />
          <path d="M90 230 q25 -15 50 0 q20 20 0 40 q-30 15 -50 -5 q-10 -20 0 -35z" fill="#9b8cff" opacity=".85" />
          <path d="M200 300 q30 -10 50 10 q-10 25 -40 20 q-20 -10 -10 -30z" fill="#ffc53d" opacity=".9" />
          <path d="M250 110 q20 -10 35 5 q5 20 -15 25 q-25 0 -20 -30z" fill="#ff6f91" opacity=".85" />
          <path d="M40 160 q40 -40 80 -20 M280 160 q40 10 60 40" stroke="#bff8ec" strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round" />
        </g>
        <ellipse cx="200" cy="64" rx="70" ry="18" fill="#eef6ff" opacity=".85" />
        <circle cx="200" cy="200" r="150" fill="url(#pl-shade)" />
      </g>
      <path d="M95 150 a120 120 0 0 1 70 -80" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".35" />
    </svg>
  );
}

function Moon({ id, size }: { id: WorldId; size: number }) {
  const w = WORLDS.find(x => x.id === id)!;
  const I = WORLD_ICONS[id];
  return (
    <span className="relative grid place-items-center rounded-full" style={{
      width: size, height: size,
      background: `radial-gradient(circle at 35% 30%, #ffffffcc 0%, ${w.color} 28%, ${w.glow} 62%, #0b1024 100%)`,
      boxShadow: `0 0 30px -4px ${w.glow}, inset -8px -10px 18px #06091488`,
    }}>
      <span className="absolute left-[22%] top-[58%] h-[14%] w-[14%] rounded-full bg-black/15" />
      <span className="absolute right-[24%] top-[24%] h-[10%] w-[10%] rounded-full bg-black/10" />
      <I size={size * 0.38} color="#060914" strokeWidth={2.2} />
    </span>
  );
}

/** Obežná dráha mesiacov okolo planéty (desktop aj mobil). */
function Orbit() {
  const box = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const hover = useRef(false);
  const [dims, setDims] = useState({ w: 900, h: 560 });

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setDims({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0, angle = -Math.PI / 2, last = performance.now();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      if (!hover.current && !reduce) angle += dt * 0.00005;
      const { w, h } = dims;
      const rx = w * (w < 640 ? 0.42 : 0.43), ry = h * 0.25;
      WORLDS.forEach((_, i) => {
        const el = refs.current[i]; if (!el) return;
        const a = angle + (i / WORLDS.length) * Math.PI * 2;
        const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        const depth = (Math.sin(a) + 1) / 2; // 0 vzadu, 1 vpredu
        const s = 0.72 + depth * 0.38;
        el.style.transform = `translate(-50%,-50%) translate(${x}px, ${y + h * 0.04}px) scale(${s})`;
        el.style.zIndex = String(depth > 0.42 ? 20 : 1);
        el.style.opacity = String(0.55 + depth * 0.45);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dims]);

  const small = dims.w < 640;
  const planet = Math.min(dims.h * (small ? 0.62 : 0.7), dims.w * (small ? 0.62 : 0.5));
  const moon = small ? 58 : 92;

  return (
    <div ref={box} className="relative mx-auto h-[min(62vh,560px)] min-h-[380px] w-full max-w-[1100px]"
      onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}>
      {/* dráha */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 rounded-[50%] border border-dashed border-white/15"
        style={{ width: dims.w * (small ? 0.84 : 0.86), height: dims.h * 0.5, transform: `translate(-50%,-50%) translateY(${dims.h * 0.04}px)` }} />
      <motion.div className="absolute left-1/2 top-1/2 z-10" style={{ width: planet, height: planet, x: '-50%', y: '-50%' }}
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}>
        <div className="animate-floaty h-full w-full"><Planet /></div>
      </motion.div>
      {WORLDS.map((w, i) => (
        <button key={w.id} ref={el => (refs.current[i] = el)} onClick={() => go(w.id)}
          className="group absolute left-1/2 top-1/2 flex flex-col items-center gap-2 rounded-full focus-visible:outline-none"
          aria-label={`${w.name} – ${w.tagline}`}>
          <span className="transition duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-aurora/60 rounded-full"><Moon id={w.id} size={moon} /></span>
          <span className={`whitespace-nowrap rounded-full border border-line bg-void/70 px-3 py-1 font-semibold backdrop-blur ${small ? 'hidden' : 'text-[15px]'}`}>{w.short}</span>
        </button>
      ))}
    </div>
  );
}

export function DailyCard() {
  const { progress, update, award } = useStore();
  const d = dailyFor();
  const done = !!progress.daily[today()];
  const I = ICONS[d.icon] ?? ICONS.star;
  return (
    <div className="panel relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-solar/20 blur-3xl" />
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-solar/15 text-solar"><I size={22} /></span>
        <div>
          <p className="text-sm font-semibold text-solar">Dnešná výzva · {d.area}</p>
          <p className="text-[13px] text-mist">Bez časomiery. Zajtra príde nová.</p>
        </div>
      </div>
      <p className="mt-4 text-[19px] font-medium leading-snug">{d.text}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {done ? (
          <span className="btn !cursor-default bg-aurora/15 text-aurora"><Check size={18} /> Splnené – na dnes stačí</span>
        ) : (
          <button className="btn-warm" onClick={() => { update(p => ({ ...p, daily: { ...p.daily, [today()]: true } })); award(30, 'Denná výzva splnená', 'daily:' + today()); }}>
            <Check size={18} /> Hotovo!
          </button>
        )}
        {d.route && <button className="btn-ghost" onClick={() => go(d.route!)}>Otvoriť svet <ArrowRight size={18} /></button>}
      </div>
    </div>
  );
}

function Latest() {
  const { items } = useStore();
  const pics = items.filter(i => i.image && ['art', 'lego', 'astro', 'adventure'].includes(i.kind)).slice(0, 4);
  const target: Record<string, WorldId> = { art: 'atelier', lego: 'dielna', astro: 'galaxia', adventure: 'expedicie' };
  return (
    <div className="panel p-6">
      <p className="text-sm font-semibold text-aurora">Najnovšie na planéte</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {pics.map(p => (
          <button key={p.id} onClick={() => go(target[p.kind])} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line">
            <img src={p.image} alt={p.title} className="h-full w-full object-cover transition group-hover:scale-105" />
            {p.demo && <DemoTag className="absolute left-1.5 top-1.5" />}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { progress } = useStore();
  const h = new Date().getHours();
  const greet = h < 10 ? 'Dobré ráno' : h < 18 ? 'Ahoj' : 'Dobrý večer';
  const first = progress.visited.length === 0;
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.5 }} className="pb-24">
      <section className="relative px-4 pt-8 text-center sm:pt-12">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-[17px] font-medium text-aurora">
          {greet}, veliteľ Martin
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mx-auto mt-2 max-w-[16ch] text-[40px] font-black leading-[1.02] sm:text-[64px]">
          Toto je tvoja planéta.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mx-auto mt-3 max-w-[48ch] text-mist">
          {first ? 'Okolo nej krúži šesť mesiacov. Každý je jeden tvoj svet. Klikni na niektorý a pristaň.' : 'Šesť mesiacov, šesť svetov. Kam poletíš dnes?'}
        </motion.p>
      </section>

      <Orbit />

      {/* svety ako karty – rýchla navigácia, najmä na mobile */}
      <section className="mx-auto mt-2 max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {WORLDS.map(w => {
            const I = WORLD_ICONS[w.id];
            const seen = progress.visited.includes(w.id);
            const crystal = progress.crystals.includes(w.id);
            return (
              <motion.button key={w.id} whileHover={{ y: -4 }} onClick={() => go(w.id)}
                className="panel-soft group relative flex min-h-[124px] flex-col items-start justify-between p-4 text-left transition hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aurora/40">
                <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: w.color + '22', color: w.color }}><I size={21} /></span>
                <span>
                  <span className="block font-display text-[15px] font-bold leading-tight">{w.short}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-mist">{seen ? (crystal ? 'Kryštál nájdený' : 'Kryštál ešte čaká') : 'Neobjavené'}</span>
                </span>
                {!seen && <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full" style={{ background: w.color, boxShadow: `0 0 12px ${w.color}` }} />}
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-6 grid max-w-[1240px] gap-4 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr]">
        <DailyCard />
        <div className="panel flex flex-col justify-between gap-5 p-6">
          <div>
            <p className="text-sm font-semibold text-nova">Tvoja cesta</p>
            <p className="mt-2 text-[17px] leading-snug">XP získavaš za objavovanie, tvorenie a skúšanie nových vecí – nie za rýchlosť.</p>
          </div>
          <XPBar />
          <button className="btn-ghost" onClick={() => go('mostik')}>Veliteľský mostík <ArrowRight size={18} /></button>
        </div>
        <Latest />
      </section>
    </motion.main>
  );
}
