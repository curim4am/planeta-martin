import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Scale, Sparkles } from 'lucide-react';
import { WorldShell, SceneTitle, Gallery, Lightbox } from '../components/Shell';
import { Crystal, DemoTag, Empty, SectionTitle } from '../components/ui';
import { worldById } from '../data/worlds';
import { PLANETS, SUN_FACTS, MOON, type Body } from '../data/space';
import { useCrystal, useStore } from '../lib/store';
import { go } from '../lib/router';

const W = worldById('galaxia')!;
type Tab = 'sustava' | 'vaha' | 'fotky' | 'objavy';

function PlanetBall({ p, size }: { p: Body; size: number }) {
  return (
    <span className="relative block rounded-full" style={{
      width: size, height: size,
      background: p.id === 'jupiter'
        ? `repeating-linear-gradient(170deg, ${p.color} 0 ${size * 0.12}px, ${p.color2} ${size * 0.12}px ${size * 0.18}px), ${p.color}`
        : `radial-gradient(circle at 35% 30%, #ffffffaa, ${p.color} 35%, ${p.color2} 100%)`,
      boxShadow: `inset -${size * 0.18}px -${size * 0.14}px ${size * 0.3}px #00000099, 0 0 ${size * 0.6}px -${size * 0.2}px ${p.color}`,
    }}>
      {p.ring && <span className="absolute left-1/2 top-1/2 rounded-[50%] border-[3px]" style={{ width: size * 2, height: size * 0.6, borderColor: p.color + 'cc', transform: 'translate(-50%,-50%) rotate(-18deg)' }} />}
    </span>
  );
}

function SolarSystem({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  pausedRef.current = paused;
  const [w, setW] = useState(900);

  useEffect(() => {
    const ro = new ResizeObserver(() => setW(box.current!.clientWidth));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  const h = w < 640 ? w * 0.85 : Math.min(520, w * 0.5);
  const tilt = w < 640 ? 0.62 : 0.4;
  const scale = w < 640 ? 0.65 : 1;

  useEffect(() => {
    let raf = 0, t = 0, last = performance.now();
    const angles = PLANETS.map((_, i) => i * 1.7);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last); last = now;
      if (!pausedRef.current && !hoverRef.current && !reduce) t += dt / 1000;
      PLANETS.forEach((p, i) => {
        const el = refs.current[i]; if (!el) return;
        const rx = (w / 2) * (0.16 + (p.orbit - 1) * 0.112);
        const a = angles[i] + (t * Math.PI * 2) / p.period;
        el.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * rx}px, ${Math.sin(a) * rx * tilt}px)`;
        el.style.zIndex = String(Math.sin(a) > 0 ? 12 : 4);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [w, tilt]);

  return (
    <div className="relative">
      <div ref={box} className="relative mx-auto w-full" style={{ height: h }}
        onPointerEnter={() => (hoverRef.current = true)} onPointerLeave={() => (hoverRef.current = false)}>
        {PLANETS.map(p => {
          const rx = (w / 2) * (0.16 + (p.orbit - 1) * 0.112);
          return <span key={p.id} className="pointer-events-none absolute left-1/2 top-1/2 rounded-[50%] border border-white/10"
            style={{ width: rx * 2, height: rx * 2 * tilt, transform: 'translate(-50%,-50%)', borderColor: selected === p.id ? p.color + '99' : undefined }} />;
        })}
        <button onClick={() => onSelect('slnko')} aria-label="Slnko" className="absolute left-1/2 top-1/2 z-[8] -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-nova/60"
          style={{ width: 64 * scale + 10, height: 64 * scale + 10, background: 'radial-gradient(circle, #fff6c9, #ffd166 35%, #ff8a3d 70%, #ff8a3d00 72%)', boxShadow: '0 0 80px 20px #ff8a3d55' }} />
        {PLANETS.map((p, i) => (
          <button key={p.id} ref={el => (refs.current[i] = el)} onClick={() => onSelect(p.id)} aria-label={p.name}
            className="group absolute left-1/2 top-1/2 grid place-items-center rounded-full p-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-aurora/60">
            <span className={`transition group-hover:scale-125 ${selected === p.id ? 'scale-125' : ''}`}><PlanetBall p={p} size={Math.max(10, p.size * scale)} /></span>
            <span className="pointer-events-none absolute top-full mt-0.5 whitespace-nowrap text-[12px] font-semibold text-ice/80 opacity-0 transition group-hover:opacity-100">{p.name}</span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 px-4">
        <button className="btn-ghost !min-h-[44px] !rounded-full !px-4 text-[15px]" onClick={() => setPaused(p => !p)}>
          {paused ? <><Play size={17} /> Spustiť pohyb</> : <><Pause size={17} /> Zastaviť pohyb</>}
        </button>
        <span className="text-[13px] text-mist">Veľkosti a vzdialenosti nie sú v mierke – inak by sa planéty nezmestili na obrazovku.</span>
      </div>
    </div>
  );
}

function BodyPanel({ id }: { id: string }) {
  const p = PLANETS.find(x => x.id === id);
  const name = p ? p.name : 'Slnko';
  const facts = p ? p.facts : SUN_FACTS;
  const color = p ? p.color : '#FFD166';
  return (
    <motion.div key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="panel p-6" style={{ boxShadow: `0 0 0 1px ${color}33, 0 30px 80px -40px ${color}` }}>
      <div className="flex items-center gap-4">
        {p ? <PlanetBall p={p} size={56} /> : <span className="block h-14 w-14 rounded-full" style={{ background: 'radial-gradient(circle,#fff6c9,#ffd166 40%,#ff8a3d)' }} />}
        <div>
          <h3 className="text-[26px] font-black" style={{ color }}>{name}</h3>
          {p && <p className="text-mist">{p.stat}</p>}
        </div>
      </div>
      <ul className="mt-5 space-y-3">
        {facts.map((f, i) => (
          <li key={i} className="flex gap-3 text-[17px] leading-snug"><Sparkles size={18} className="mt-1 shrink-0" style={{ color }} />{f}</li>
        ))}
      </ul>
      {p && <p className="mt-5 rounded-2xl bg-white/[0.04] px-4 py-3 text-[15px] text-mist">Gravitácia: {p.gravity.toLocaleString('sk')}× zemská. Batoh, ktorý na Zemi váži 10 kg, by tu vážil {(10 * p.gravity).toLocaleString('sk', { maximumFractionDigits: 1 })} kg.</p>}
    </motion.div>
  );
}

function StarScale() {
  const [kg, setKg] = useState('30');
  const n = Math.max(0, Math.min(500, Number(kg.replace(',', '.')) || 0));
  const rows = [...PLANETS.slice(0, 3), { id: 'mesiac', name: MOON.name, gravity: MOON.gravity, color: '#d9dde8' } as unknown as Body, ...PLANETS.slice(3)];
  const max = Math.max(...rows.map(r => r.gravity));
  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="panel p-6">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#9B8CFF22] text-[#9B8CFF]"><Scale /></span>
        <h3 className="mt-4 text-xl font-bold">Hviezdna váha</h3>
        <p className="mt-1 text-mist">Napíš, koľko niečo váži na Zemi – napríklad tvoj batoh, pes alebo LEGO krabica. Váha ukáže, koľko by to vážilo inde.</p>
        <label className="label mt-5" htmlFor="kg">Hmotnosť na Zemi (kg)</label>
        <input id="kg" inputMode="decimal" className="input font-display text-2xl" value={kg} onChange={e => setKg(e.target.value)} />
        <p className="mt-3 text-[13px] text-mist">Nič sa neukladá. (Presnejšie: mení sa „tiaž“ – sila, ktorou ťa planéta priťahuje.)</p>
      </div>
      <div className="panel space-y-2.5 p-6">
        {rows.map(r => (
          <div key={r.id} className="grid grid-cols-[86px_1fr_90px] items-center gap-3">
            <span className="font-semibold">{r.name}</span>
            <div className="h-7 overflow-hidden rounded-full bg-white/[0.05]">
              <motion.div className="h-full rounded-full" style={{ background: r.color }} initial={false} animate={{ width: `${(r.gravity / max) * 100}%` }} />
            </div>
            <span className="text-right font-display text-[15px] font-bold tabular-nums">{(n * r.gravity).toLocaleString('sk', { maximumFractionDigits: 1 })} kg</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Discoveries() {
  const { items, addItem, award } = useStore();
  const list = items.filter(i => i.kind === 'discovery');
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: '', text: '', date: '' });
  const save = async () => {
    if (!f.title.trim()) return;
    await addItem({ kind: 'discovery', title: f.title.trim(), text: f.text.trim(), date: f.date.trim() });
    award(10, 'Zápis v denníku objavov');
    setF({ title: '', text: '', date: '' }); setOpen(false);
  };
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle sub="Čo si videl na oblohe, čo ťa prekvapilo, na čo sa chceš ešte pozrieť.">Denník objavov</SectionTitle>
        <button className="btn-primary mb-5" onClick={() => setOpen(o => !o)}><Plus size={18} /> Nový zápis</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
              <div><label className="label" htmlFor="d-t">Čo som objavil</label><input id="d-t" className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Napríklad: Mesiac mal okolo seba kruh" /></div>
              <div><label className="label" htmlFor="d-d">Kedy</label><input id="d-d" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} placeholder="dnes večer" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="d-x">Poznámka</label><textarea id="d-x" rows={3} className="input" value={f.text} onChange={e => setF({ ...f, text: e.target.value })} /></div>
              <div className="sm:col-span-2"><button className="btn-primary" onClick={save} disabled={!f.title.trim()}>Uložiť do denníka</button></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {list.length === 0 ? <Empty>Denník je zatiaľ prázdny. Prvý objav môže prísť už dnes večer.</Empty> : (
        <ol className="relative space-y-4 border-l border-dashed border-[#9B8CFF55] pl-6">
          {list.map(d => (
            <li key={d.id} className="relative">
              <span className="absolute -left-[31px] top-2 h-3.5 w-3.5 rounded-full bg-[#9B8CFF] shadow-[0_0_14px_#9B8CFF]" />
              <div className="panel-soft p-4">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-sans text-[18px] font-semibold">{d.title}</h3>{d.demo && <DemoTag />}{d.date && <span className="chip">{d.date}</span>}</div>
                {d.text && <p className="mt-1 text-mist">{d.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function Galaxy() {
  const [tab, setTab] = useState<Tab>('sustava');
  const [sel, setSel] = useState<string | null>(null);
  const [lb, setLb] = useState<number | null>(null);
  const { items, progress, update, award } = useStore();
  const crystal = useCrystal('galaxia');
  const photos = items.filter(i => i.kind === 'astro');

  const select = (id: string) => {
    setSel(id);
    if (!progress.facts.includes(id)) {
      update(p => ({ ...p, facts: [...p.facts, id] }));
      const name = PLANETS.find(p => p.id === id)?.name ?? 'Slnko';
      award(5, `Preskúmané: ${name}`, 'fact:' + id);
    }
    setTimeout(() => document.getElementById('body-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  };
  const explored = PLANETS.filter(p => progress.facts.includes(p.id)).length;

  const scene = (
    <div className="relative mx-auto max-w-[1240px] px-4 pb-6 pt-6 sm:px-6">
      <Crystal found={crystal.found} onFind={crystal.collect} className="right-[8%] top-2" size={18} />
      <SceneTitle world={W} eyebrow="Martinova observatória">Klikni na planétu a zisti, čo skrýva. Preskúmané: {explored} z 8.</SceneTitle>
    </div>
  );

  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={setTab}
      tabs={[{ id: 'sustava', label: 'Slnečná sústava' }, { id: 'vaha', label: 'Hviezdna váha' }, { id: 'fotky', label: 'Astrofotky' }, { id: 'objavy', label: 'Denník objavov' }]}>
      {tab === 'sustava' && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          <div className="panel overflow-hidden py-4">
            <SolarSystem selected={sel} onSelect={select} />
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
              {PLANETS.map(p => (
                <button key={p.id} onClick={() => select(p.id)} className="pill shrink-0 border-line" aria-pressed={sel === p.id}>
                  <span className="h-3 w-3 rounded-full" style={{ background: p.color }} />{p.name}{progress.facts.includes(p.id) && <span className="text-aurora">✓</span>}
                </button>
              ))}
            </div>
          </div>
          <div id="body-panel" className="lg:sticky lg:top-36">
            {sel ? <BodyPanel id={sel} /> : (
              <div className="panel p-6">
                <p className="text-sm font-semibold text-[#9B8CFF]">Misia</p>
                <p className="mt-2 text-[19px] font-medium leading-snug">Vyber si planétu. Každá má svoje tajomstvo – a za preskúmanie všetkých ôsmich dostaneš odznak Planetológ.</p>
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'vaha' && <StarScale />}
      {tab === 'fotky' && (
        <div>
          <SectionTitle sub="Vesmír cez Martinov DwarfLab. Fotky pridáva rodič v Rodičovskej zóne – nikde sa nezverejňujú.">Martinove astrofotky</SectionTitle>
          {photos.length ? <Gallery items={photos} onOpen={setLb} aspect="aspect-square" /> : <Empty>Zatiaľ tu nie sú žiadne fotky. <button className="mt-3 text-aurora underline" onClick={() => go('rodic')}>Pridať v Rodičovskej zóne</button></Empty>}
          <Lightbox items={photos} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
        </div>
      )}
      {tab === 'objavy' && <Discoveries />}
    </WorldShell>
  );
}
