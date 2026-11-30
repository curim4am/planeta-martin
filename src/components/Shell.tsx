import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Gem } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from './Logo';
import { Helmet, Modal, DemoTag } from './ui';
import { useStore } from '../lib/store';
import { levelOf } from '../lib/game';
import { go } from '../lib/router';
import type { World } from '../data/worlds';
import type { Item } from '../lib/types';

export function HUD() {
  const { progress } = useStore();
  const lv = levelOf(progress.xp);
  return (
    <header className="sticky top-0 z-40 border-b border-line/50 bg-void/55 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
        <button onClick={() => go('domov')} className="rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aurora/40" aria-label="Domov – Planéta Martin">
          <Logo compact />
        </button>
        <button onClick={() => go('mostik')} className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.04] py-1 pl-3 pr-1.5 transition hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aurora/40" aria-label="Veliteľský mostík">
          <span className="hidden text-right leading-tight sm:block">
            <span className="block text-[13px] text-mist">Úroveň {lv.level}</span>
            <span className="block text-[14px] font-semibold">{lv.title}</span>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-[#9B8CFF22] px-2 py-1 text-sm font-semibold text-[#c9bcff]"><Gem size={15} />{progress.crystals.length}/6</span>
          <span className="rounded-full bg-aurora/15 px-2.5 py-1 font-display text-[13px] font-bold text-aurora">{progress.xp} XP</span>
          <Helmet avatar={progress.avatar} size={40} />
        </button>
      </div>
    </header>
  );
}

/** Spoločný rámec sveta: scéna navrchu, karty sekcií, obsah. */
export function WorldShell<T extends string>({ world, scene, tabs, tab, onTab, children }: {
  world: World; scene: ReactNode; tabs: { id: T; label: string }[]; tab: T; onTab: (t: T) => void; children: ReactNode;
}) {
  const { progress, update, award } = useStore();
  useEffect(() => {
    if (!progress.visited.includes(world.id)) {
      update(p => ({ ...p, visited: [...p.visited, world.id] }));
      award(20, `Pristál si: ${world.short}`, 'visit:' + world.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world.id]);

  return (
    <motion.main initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="pb-24" style={{ ['--wc' as string]: world.color }}>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(80% 90% at 70% 0%, ${world.glow}33, transparent 65%)` }} />
        <div className="relative mx-auto max-w-[1240px] px-4 pt-5 sm:px-6">
          <button onClick={() => go('domov')} className="btn-ghost !min-h-[44px] !rounded-full !px-4 text-[15px]"><ArrowLeft size={18} /> Späť na planétu</button>
        </div>
        {scene}
      </section>
      <nav className="sticky top-16 z-30 border-y border-line/40 bg-void/70 backdrop-blur-xl" aria-label="Sekcie sveta">
        <div className="no-scrollbar mx-auto flex max-w-[1240px] gap-1 overflow-x-auto px-3 py-2 sm:px-5" role="tablist">
          {tabs.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => onTab(t.id)} className="pill shrink-0"
              style={tab === t.id ? { color: world.color, borderColor: world.color + '55', background: world.color + '18' } : undefined}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      <div className="mx-auto max-w-[1240px] px-4 pt-8 sm:px-6">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{children}</motion.div>
      </div>
    </motion.main>
  );
}

export function SceneTitle({ world, eyebrow, children }: { world: World; eyebrow?: string; children?: ReactNode }) {
  return (
    <div className="relative z-10 max-w-[560px]">
      <p className="mb-2 text-[15px] font-semibold" style={{ color: world.color }}>{eyebrow ?? 'Martinov svet'}</p>
      <h1 className="text-[34px] font-black leading-[1.05] sm:text-[48px]">{world.name}</h1>
      <p className="mt-3 text-[17px] text-mist">{children ?? world.tagline}</p>
    </div>
  );
}

/** Prehliadač obrázkov s listovaním šípkami. */
export function Lightbox({ items, index, onClose, onIndex }: { items: Item[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const [, force] = useState(0);
  const it = index != null ? items[index] : null;
  useEffect(() => {
    if (index == null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', k); force(x => x + 1);
    return () => window.removeEventListener('keydown', k);
  }, [index, items.length, onIndex]);
  return (
    <Modal open={!!it} onClose={onClose} wide>
      {it && (
        <div>
          <div className="relative overflow-hidden rounded-2xl bg-black">
            {it.image && <img src={it.image} alt={it.title} className="mx-auto max-h-[64vh] w-auto object-contain" />}
            {items.length > 1 && <>
              <button aria-label="Predchádzajúci" onClick={() => onIndex((index! - 1 + items.length) % items.length)} className="btn-ghost absolute left-2 top-1/2 -translate-y-1/2 !rounded-full !bg-void/60 !px-3"><ChevronLeft /></button>
              <button aria-label="Ďalší" onClick={() => onIndex((index! + 1) % items.length)} className="btn-ghost absolute right-2 top-1/2 -translate-y-1/2 !rounded-full !bg-void/60 !px-3"><ChevronRight /></button>
            </>}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-bold">{it.title}</h3>{it.demo && <DemoTag />}
            {it.date && <span className="chip">{it.date}</span>}
          </div>
          {it.text && <p className="mt-2 text-mist">{it.text}</p>}
        </div>
      )}
    </Modal>
  );
}

/** Mriežka obrázkov (galéria). */
export function Gallery({ items, onOpen, aspect = 'aspect-[4/3]', caption }: { items: Item[]; onOpen: (i: number) => void; aspect?: string; caption?: (i: Item) => ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((it, i) => (
        <motion.button key={it.id} layout onClick={() => onOpen(i)} whileHover={{ y: -4 }}
          className="group overflow-hidden rounded-2xl border border-line bg-hull/70 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aurora/40">
          <div className={`relative ${aspect} overflow-hidden bg-black`}>
            {it.image && <img src={it.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
            {it.demo && <DemoTag className="absolute left-2 top-2" />}
          </div>
          <div className="px-3 py-2.5">
            <p className="truncate font-semibold">{it.title}</p>
            {caption?.(it)}
          </div>
        </motion.button>
      ))}
    </div>
  );
}
