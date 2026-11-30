import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import {
  Blocks, Brush, Building2, Crown, Gem, Globe2, Layers, Map, Orbit, Puzzle, Rocket, Sparkles, Sun, X,
  Telescope, Palette, Mountain, Waves, Star, Calculator, type LucideIcon,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { levelOf } from '../lib/game';
import type { Avatar } from '../lib/types';

export const ICONS: Record<string, LucideIcon> = {
  rocket: Rocket, orbit: Orbit, globe: Globe2, brush: Brush, blocks: Blocks, layers: Layers, sparkles: Sparkles,
  building: Building2, crown: Crown, puzzle: Puzzle, map: Map, gem: Gem, sun: Sun, telescope: Telescope,
  palette: Palette, mountain: Mountain, waves: Waves, star: Star, calc: Calculator,
};

export function Modal({ open, onClose, children, title, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; title?: string; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-void/75 p-3 backdrop-blur-md sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal aria-label={title}
            className={`panel relative max-h-[92vh] w-full overflow-y-auto p-5 sm:p-7 ${wide ? 'max-w-4xl' : 'max-w-xl'}`}
            initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }} onClick={e => e.stopPropagation()}>
            <button onClick={onClose} aria-label="Zavrieť" className="btn-ghost absolute right-3 top-3 !min-h-[44px] !px-3"><X size={20} /></button>
            {title && <h2 className="mb-4 pr-12 text-xl font-bold">{title}</h2>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Toasty: XP, nové úrovne, odznaky a kryštály. */
export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-3" aria-live="polite">
      <AnimatePresence>
        {toasts.map(t => {
          const big = t.kind !== 'xp';
          const Icon = t.kind === 'crystal' ? Gem : t.kind === 'badge' ? Sparkles : t.kind === 'level' ? Crown : Star;
          const tint = t.kind === 'crystal' ? '#9B8CFF' : t.kind === 'level' ? '#FFD166' : t.kind === 'badge' ? '#FF8A3D' : '#3FF0C9';
          return (
            <motion.button key={t.id} layout onClick={() => dismissToast(t.id)}
              initial={{ y: 30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0, scale: 0.95 }}
              className={`pointer-events-auto panel flex items-center gap-3 text-left ${big ? 'px-5 py-4' : 'px-4 py-2.5'}`}
              style={{ boxShadow: `0 0 0 1px ${tint}55, 0 20px 50px -20px ${tint}` }}>
              <span className="grid place-items-center rounded-xl" style={{ background: tint + '22', color: tint, width: big ? 44 : 32, height: big ? 44 : 32 }}><Icon size={big ? 24 : 18} /></span>
              <span>
                <span className={`block font-semibold ${big ? 'text-[17px]' : 'text-[15px]'}`}>{t.title}</span>
                {t.sub && <span className="block text-sm text-mist">{t.sub}</span>}
              </span>
              {t.xp ? <span className="ml-2 font-display text-sm font-bold" style={{ color: tint }}>+{t.xp} XP</span> : null}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Ukrytý hviezdny kryštál. Po nájdení zmizne. */
export function Crystal({ found, onFind, className = '', size = 26 }: { found: boolean; onFind: () => void; className?: string; size?: number }) {
  if (found) return null;
  return (
    <button onClick={onFind} aria-label="Niečo sa tu trblieta" className={`group absolute z-10 grid place-items-center ${className}`} style={{ width: size + 18, height: size + 18 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" className="crystal-glint transition group-hover:scale-125" style={{ filter: 'drop-shadow(0 0 6px #b9a8ff)' }}>
        <path d="M12 2 L19 9 L12 22 L5 9 Z" fill="#c9bcff" />
        <path d="M12 2 L15 9 L12 22 L9 9 Z" fill="#ffffff" opacity=".6" />
        <path d="M5 9 H19" stroke="#8b7bff" strokeWidth=".8" />
      </svg>
    </button>
  );
}

export function DemoTag({ className = '' }: { className?: string }) {
  return <span className={`demo-tag ${className}`} title="Ukážkový obsah – rodič ho nahradí skutočným">Demo</span>;
}

export function XPBar({ compact = false }: { compact?: boolean }) {
  const { progress } = useStore();
  const lv = levelOf(progress.xp);
  return (
    <div className={compact ? 'w-full' : 'w-full'}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">Úroveň {lv.level} · {lv.title}</span>
        <span className="text-mist">{progress.xp} XP{lv.next ? ` / ${lv.next.xp}` : ''}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-aurora to-nova" initial={false} animate={{ width: `${Math.max(4, lv.pct * 100)}%` }} transition={{ type: 'spring', damping: 30 }} />
      </div>
    </div>
  );
}

const PATCHES: Record<string, LucideIcon> = { rocket: Rocket, blocks: Blocks, brush: Brush, star: Star, mountain: Mountain, waves: Waves, telescope: Telescope, calc: Calculator };
export const PATCH_KEYS = Object.keys(PATCHES);

/** Martinov avatar – astronautská prilba (žiadna fotka = súkromie). */
export function Helmet({ avatar, size = 64 }: { avatar: Avatar; size?: number }) {
  const P = PATCHES[avatar.patch] ?? Rocket;
  const id = 'h' + avatar.suit.slice(1) + avatar.visor.slice(1);
  return (
    <span className="relative inline-block" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <defs>
          <radialGradient id={id + 'v'} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".25" stopColor={avatar.visor} /><stop offset="1" stopColor="#060914" /></radialGradient>
          <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c9d3ee" /></linearGradient>
        </defs>
        <path d="M14 96 Q14 76 50 74 Q86 76 86 96Z" fill={avatar.suit} />
        <circle cx="50" cy="44" r="36" fill={`url(#${id}s)`} />
        <rect x="22" y="26" width="56" height="40" rx="20" fill={`url(#${id}v)`} />
        <path d="M30 34 Q36 29 44 30" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />
        <rect x="44" y="6" width="12" height="6" rx="3" fill={avatar.suit} />
      </svg>
      <span className="absolute bottom-[2%] right-[2%] grid place-items-center rounded-full bg-void ring-2" style={{ width: size * 0.34, height: size * 0.34, color: avatar.suit, boxShadow: `0 0 0 2px ${avatar.suit}` }}>
        <P size={size * 0.19} />
      </span>
    </span>
  );
}

export function SectionTitle({ children, sub, color }: { children: ReactNode; sub?: string; color?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-[26px] font-bold leading-tight sm:text-[30px]" style={color ? { color } : undefined}>{children}</h2>
      {sub && <p className="mt-1 max-w-[62ch] text-mist">{sub}</p>}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="panel-soft grid place-items-center px-6 py-10 text-center text-mist">{children}</div>;
}
