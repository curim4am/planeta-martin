import { motion } from 'framer-motion';
import { useState } from 'react';
import { Check, Heart, MapPin, Mountain, Snowflake, Tent, Waves, Footprints, type LucideIcon } from 'lucide-react';
import { WorldShell, SceneTitle, Gallery, Lightbox } from '../components/Shell';
import { Crystal, DemoTag, Empty, SectionTitle } from '../components/ui';
import WorldMap, { type Pin } from '../components/WorldMap';
import { worldById } from '../data/worlds';
import { TIPS } from '../data/places';
import { demoLandscape } from '../data/demo';
import { useCrystal, useStore } from '../lib/store';
import { go } from '../lib/router';
import type { AdventureCat } from '../lib/types';

const W = worldById('expedicie')!;
type Tab = 'mapa' | 'dennik' | 'chata' | 'tipy';

export const CATS: Record<AdventureCat, { name: string; icon: LucideIcon; color: string }> = {
  lyze: { name: 'Lyžovanie', icon: Snowflake, color: '#9fd8ff' },
  hory: { name: 'Hory', icon: Mountain, color: '#7ED957' },
  more: { name: 'More', icon: Waves, color: '#5AA9FF' },
  vylet: { name: 'Výlety', icon: Footprints, color: '#FFC53D' },
  chata: { name: 'Terryho chata', icon: Tent, color: '#FF8A4C' },
};

function Landscape({ crystal }: { crystal: ReturnType<typeof useCrystal> }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] sm:h-[210px]" aria-hidden>
      <svg viewBox="0 0 1200 210" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4f8f" /><stop offset="1" stopColor="#1a2550" /></linearGradient>
          <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24346a" /><stop offset="1" stopColor="#0d1533" /></linearGradient>
          <linearGradient id="sea2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f6fb0" /><stop offset="1" stopColor="#0b1838" /></linearGradient>
        </defs>
        <path d="M0 150 L120 70 L210 120 L330 30 L450 110 L540 60 L640 130 L700 160 L700 210 L0 210Z" fill="url(#m1)" />
        <path d="M300 48 L330 30 L360 52 L345 58 L330 48 L315 60Z M520 72 L540 60 L560 75 L540 80Z" fill="#eef6ff" />
        <path d="M0 180 L160 120 L260 160 L380 100 L520 170 L640 175 L640 210 L0 210Z" fill="url(#m2)" />
        <path d="M640 160 Q 900 150 1200 165 L1200 210 L640 210Z" fill="url(#sea2)" />
        {[0, 1, 2].map(i => <path key={i} d={`M${680 + i * 160} ${178 + i * 8} q 30 -6 60 0 t 60 0`} stroke="#ffffff33" strokeWidth="2.5" fill="none" />)}
        <g transform="translate(205 128)"><path d="M0 18 L16 4 L32 18Z" fill="#ff8a4c" /><rect x="4" y="17" width="24" height="14" fill="#8a5236" /><rect x="13" y="22" width="6" height="9" fill="#ffd166" /></g>
      </svg>
      <div className="pointer-events-auto"><Crystal found={crystal.found} onFind={crystal.collect} className="left-[27%] top-[2%]" size={18} /></div>
    </div>
  );
}

function MapTab() {
  const { items, progress } = useStore();
  const [sel, setSel] = useState<string | null>(null);
  const places = items.filter(i => i.kind === 'place' && i.lat != null && i.lon != null);
  const wish = TIPS.filter(t => progress.wishlist.includes(t.id));
  const pins: Pin[] = [
    ...places.map(p => ({ id: p.id, lat: p.lat!, lon: p.lon!, color: p.status === 'dream' ? '#FF8A4C' : '#3FF0C9', label: p.title, ring: p.status !== 'dream' })),
    ...wish.map(t => ({ id: 'tip:' + t.id, lat: t.lat, lon: t.lon, color: '#FF8A4C', label: t.name })),
  ];
  const selPlace = places.find(p => p.id === sel);
  const selTip = sel?.startsWith('tip:') ? TIPS.find(t => 'tip:' + t.id === sel) : null;
  const visited = places.filter(p => p.status !== 'dream' && !p.demo).length;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <div className="panel overflow-hidden p-2 sm:p-4">
        <WorldMap pins={pins} selected={sel} onPin={setSel} />
        <div className="flex flex-wrap gap-4 px-2 pb-1 pt-3 text-[14px]">
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-aurora" /> Tu som bol</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-solar" /> Sem chcem ísť</span>
          <span className="text-mist">Na mape sú len krajiny a oblasti – nikdy presné adresy.</span>
        </div>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="panel-soft p-4"><p className="text-sm text-mist">Navštívené miesta</p><p className="font-display text-3xl font-black text-aurora">{visited}</p></div>
          <div className="panel-soft p-4"><p className="text-sm text-mist">Vysnívané</p><p className="font-display text-3xl font-black text-solar">{wish.length + places.filter(p => p.status === 'dream').length}</p></div>
        </div>
        {selPlace ? (
          <motion.div key={selPlace.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="panel p-5">
            <div className="flex items-center gap-2"><MapPin size={18} className={selPlace.status === 'dream' ? 'text-solar' : 'text-aurora'} /><h3 className="font-sans text-xl font-semibold">{selPlace.title}</h3>{selPlace.demo && <DemoTag />}</div>
            {selPlace.text && <p className="mt-2 text-mist">{selPlace.text}</p>}
            {selPlace.image && <img src={selPlace.image} alt="" className="mt-3 rounded-xl" />}
          </motion.div>
        ) : selTip ? (
          <motion.div key={selTip.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="panel p-5">
            <p className="text-sm font-semibold text-solar">Na Martinovom zozname snov</p>
            <h3 className="mt-1 font-sans text-xl font-semibold">{selTip.name}</h3>
            <p className="text-[14px] text-mist">{selTip.country}</p>
            <p className="mt-2">{selTip.fact}</p>
          </motion.div>
        ) : (
          <div className="panel p-5">
            <p className="font-semibold">Klikni na bod na mape.</p>
            <p className="mt-1 text-mist">Miesta, kde Martin bol, pridáva rodič. Vysnívané miesta si môžeš pridať sám v časti Objaviteľské tipy.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Journal() {
  const { items } = useStore();
  const [cat, setCat] = useState<AdventureCat | 'vsetko'>('vsetko');
  const [lb, setLb] = useState<number | null>(null);
  const list = items.filter(i => i.kind === 'adventure' && (cat === 'vsetko' || i.category === cat));
  const withImg = list.filter(i => i.image);
  return (
    <div>
      <SectionTitle sub="Spomienky z hôr, svahov, pláží a výletov. Zápisy a fotky pridáva rodič – môžete ich písať spolu.">Denník dobrodružstiev</SectionTitle>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        <button className="pill shrink-0 border-line" aria-pressed={cat === 'vsetko'} onClick={() => setCat('vsetko')}>Všetko</button>
        {(Object.keys(CATS) as AdventureCat[]).map(c => { const I = CATS[c].icon; return <button key={c} className="pill shrink-0 border-line" aria-pressed={cat === c} onClick={() => setCat(c)}><I size={16} color={CATS[c].color} />{CATS[c].name}</button>; })}
      </div>
      {list.length === 0 ? <Empty>Tu zatiaľ nie sú žiadne spomienky.</Empty> : (
        <Gallery items={withImg} onOpen={setLb} caption={i => <span className="text-[13px] text-mist">{CATS[i.category ?? 'vylet'].name}{i.date ? ` · ${i.date}` : ''}</span>} />
      )}
      {list.filter(i => !i.image).length > 0 && (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {list.filter(i => !i.image).map(i => (
            <div key={i.id} className="panel-soft p-4"><div className="flex items-center gap-2"><h3 className="font-sans text-[17px] font-semibold">{i.title}</h3>{i.date && <span className="chip">{i.date}</span>}</div>{i.text && <p className="mt-1 text-mist">{i.text}</p>}</div>
          ))}
        </div>
      )}
      <Lightbox items={withImg} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </div>
  );
}

function Chalet() {
  const { items } = useStore();
  const [lb, setLb] = useState<number | null>(null);
  const memories = items.filter(i => i.kind === 'adventure' && i.category === 'chata');
  const pics = memories.filter(m => m.image);
  return (
    <div>
      <div className="panel relative overflow-hidden">
        <img src={demoLandscape('terry', 'chata')} alt="" className="h-[260px] w-full object-cover opacity-80 sm:h-[340px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-hull via-hull/40 to-transparent" />
        <div className="absolute bottom-0 p-6 sm:p-8">
          <p className="text-sm font-semibold text-solar">Legendárne miesto</p>
          <h2 className="mt-1 text-[32px] font-black leading-tight sm:text-[44px]">Terryho chata</h2>
          <p className="mt-2 max-w-[52ch] text-[17px] text-ice/90">Miesto, kde Martin prespal. Každý objaviteľ má jedno miesto, na ktoré sa nezabúda.</p>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-void/70 px-3 py-1 text-[13px] text-mist">Ilustrácia</span>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <h3 className="mb-3 text-xl font-bold">Spomienky z chaty</h3>
          {memories.length === 0 ? (
            <Empty>
              <p>Táto kniha spomienok ešte čaká na prvý zápis.</p>
              <p className="mt-1 text-[15px]">Čo si tam zažil? Aké to bolo spať na chate? Napíšte to s rodičom spolu.</p>
              <button className="btn-ghost mt-4" onClick={() => go('rodic')}>Pridať spomienku (rodič)</button>
            </Empty>
          ) : (
            <>
              {pics.length > 0 && <Gallery items={pics} onOpen={setLb} />}
              <div className="mt-4 space-y-3">{memories.filter(m => m.text).map(m => <div key={m.id} className="panel-soft p-4"><p className="font-semibold">{m.title}</p><p className="mt-1 text-mist">{m.text}</p></div>)}</div>
            </>
          )}
          <Lightbox items={pics} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
        </div>
        <div className="panel p-5">
          <p className="font-semibold">Otázky do denníka</p>
          <ul className="mt-3 space-y-2.5 text-mist">
            {['Čo bolo na chate najlepšie?', 'Čo si počul v noci?', 'Čo ste jedli?', 'Čo by si tam chcel zažiť nabudúce?', 'Nakresli chatu tak, ako si ju pamätáš.'].map(q => <li key={q} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-solar" />{q}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Tips() {
  const { progress, update, award } = useStore();
  const [theme, setTheme] = useState<'vsetko' | 'hory' | 'more' | 'vesmir' | 'priroda'>('vsetko');
  const list = TIPS.filter(t => theme === 'vsetko' || t.theme === theme);
  const toggle = (id: string) => {
    const on = progress.wishlist.includes(id);
    update(p => ({ ...p, wishlist: on ? p.wishlist.filter(x => x !== id) : [...p.wishlist, id] }));
    if (!on) award(5, 'Nové miesto na zozname snov', 'wish:' + id);
  };
  const labels = { vsetko: 'Všetko', hory: 'Hory', more: 'More', vesmir: 'Pre astronómov', priroda: 'Divy prírody' };
  return (
    <div>
      <SectionTitle sub="Skutočné miesta na Zemi. Ak sa ti niektoré páči, pridaj si ho na mapu ako vysnívané.">Objaviteľské tipy</SectionTitle>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {(Object.keys(labels) as (keyof typeof labels)[]).map(k => <button key={k} className="pill shrink-0 border-line" aria-pressed={theme === k} onClick={() => setTheme(k)}>{labels[k]}</button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(t => {
          const on = progress.wishlist.includes(t.id);
          return (
            <div key={t.id} className={`panel-soft flex flex-col p-5 ${on ? 'border-solar/50' : ''}`}>
              <p className="text-[13px] text-mist">{t.country}</p>
              <h3 className="font-sans text-[19px] font-semibold">{t.name}</h3>
              <p className="mt-2 flex-1 text-[16px] text-ice/85">{t.fact}</p>
              <button onClick={() => toggle(t.id)} className={`btn mt-4 ${on ? 'bg-solar text-void' : 'border border-line bg-white/[0.04]'}`}>
                <Heart size={18} fill={on ? 'currentColor' : 'none'} /> {on ? 'Na mojej mape' : 'Chcem tam ísť'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Expeditions() {
  const [tab, setTab] = useState<Tab>('mapa');
  const crystal = useCrystal('expedicie');
  const scene = (
    <div className="relative mx-auto min-h-[340px] max-w-[1240px] px-4 pb-[190px] pt-6 sm:min-h-[380px] sm:px-6 sm:pb-[220px]">
      <SceneTitle world={W} eyebrow="Martinove expedície">Hory, lyže, more, výlety a mapa sveta – miesta, kde Martin bol, a miesta, kam raz pôjde.</SceneTitle>
      <Landscape crystal={crystal} />
    </div>
  );
  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={setTab}
      tabs={[{ id: 'mapa', label: 'Mapa objavov' }, { id: 'dennik', label: 'Denník dobrodružstiev' }, { id: 'chata', label: 'Terryho chata' }, { id: 'tipy', label: 'Objaviteľské tipy' }]}>
      {tab === 'mapa' && <MapTab />}
      {tab === 'dennik' && <Journal />}
      {tab === 'chata' && <Chalet />}
      {tab === 'tipy' && <Tips />}
    </WorldShell>
  );
}
