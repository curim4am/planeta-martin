import { useEffect, useRef, useState } from 'react';
import { Eraser, Lightbulb, Plus, Save, Trash2, Undo2 } from 'lucide-react';
import { WorldShell, SceneTitle, Gallery, Lightbox } from '../components/Shell';
import { Crystal, DemoTag, Empty, SectionTitle } from '../components/ui';
import { worldById } from '../data/worlds';
import { useCrystal, useStore } from '../lib/store';

const W = worldById('atelier')!;
type Tab = 'galeria' | 'doska' | 'napady';

const COLORS = ['#101426', '#ffffff', '#FF3D6E', '#FF8A3D', '#FFD166', '#7ED957', '#1fa7a8', '#3FF0C9', '#5AA9FF', '#2E3FD8', '#9B8CFF', '#8a5236'];
const SIZES = [4, 10, 22];

function DrawingBoard({ onSaved }: { onSaved: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(COLORS[2]);
  const [size, setSize] = useState(SIZES[1]);
  const [eraser, setEraser] = useState(false);
  const [title, setTitle] = useState('');
  const [dirty, setDirty] = useState(false);
  const history = useRef<ImageData[]>([]);
  const drawing = useRef<{ x: number; y: number } | null>(null);
  const { addItem, award, update } = useStore();
  const BG = '#FBF7EF';

  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, 1200, 900);
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1200, y: ((e.clientY - r.top) / r.height) * 900 };
  };
  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }, pressure = 0.5) => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.strokeStyle = eraser ? BG : color;
    ctx.lineWidth = size * 2 * (0.7 + pressure * 0.6);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  const down = (e: React.PointerEvent) => {
    const ctx = ref.current!.getContext('2d')!;
    history.current = [...history.current.slice(-19), ctx.getImageData(0, 0, 1200, 900)];
    ref.current!.setPointerCapture(e.pointerId);
    const p = pos(e); drawing.current = p; stroke(p, p, e.pressure || 0.5); setDirty(true);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = pos(e); stroke(drawing.current, p, e.pressure || 0.5); drawing.current = p;
  };
  const up = () => { drawing.current = null; };
  const undo = () => {
    const last = history.current.pop();
    if (last) ref.current!.getContext('2d')!.putImageData(last, 0, 0);
  };
  const clear = () => {
    const ctx = ref.current!.getContext('2d')!;
    history.current = [...history.current.slice(-19), ctx.getImageData(0, 0, 1200, 900)];
    ctx.fillStyle = BG; ctx.fillRect(0, 0, 1200, 900); setDirty(false);
  };
  const save = async () => {
    const image = ref.current!.toDataURL('image/jpeg', 0.88);
    await addItem({ kind: 'art', artType: 'doska', title: title.trim() || 'Obrázok z kresliacej dosky', image, date: new Date().toLocaleDateString('sk') });
    update(p => ({ ...p, drawings: p.drawings + 1 }));
    award(15, 'Nový obrázok v galérii');
    clear(); setTitle(''); history.current = []; onSaved();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <div className="panel overflow-hidden p-2 sm:p-3">
        <canvas ref={ref} width={1200} height={900} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className="block aspect-[4/3] w-full cursor-crosshair rounded-2xl" style={{ touchAction: 'none' }} aria-label="Kresliaca doska" />
      </div>
      <div className="panel space-y-5 p-5">
        <div>
          <p className="label">Farba</p>
          <div className="grid grid-cols-6 gap-2">
            {COLORS.map(c => (
              <button key={c} aria-label={'Farba ' + c} onClick={() => { setColor(c); setEraser(false); }}
                className="aspect-square rounded-full border-2 transition hover:scale-110"
                style={{ background: c, borderColor: color === c && !eraser ? '#3FF0C9' : 'transparent', boxShadow: color === c && !eraser ? '0 0 0 3px #060914 inset' : undefined }} />
            ))}
          </div>
        </div>
        <div>
          <p className="label">Hrúbka</p>
          <div className="flex gap-2">
            {SIZES.map(s => (
              <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} aria-label={'Hrúbka ' + s}
                className={`grid h-12 flex-1 place-items-center rounded-2xl border ${size === s ? 'border-aurora bg-aurora/10' : 'border-line bg-white/[0.04]'}`}>
                <span className="rounded-full bg-ice" style={{ width: s + 4, height: s + 4 }} />
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button className={`btn-ghost !px-2 ${eraser ? '!border-aurora !bg-aurora/10' : ''}`} onClick={() => setEraser(e => !e)} aria-pressed={eraser} title="Guma"><Eraser size={20} /></button>
          <button className="btn-ghost !px-2" onClick={undo} title="Späť"><Undo2 size={20} /></button>
          <button className="btn-ghost !px-2" onClick={clear} title="Vymazať všetko"><Trash2 size={20} /></button>
        </div>
        <div>
          <label className="label" htmlFor="art-title">Názov obrázka</label>
          <input id="art-title" className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ako sa volá?" />
        </div>
        <button className="btn-primary w-full" onClick={save} disabled={!dirty}><Save size={18} /> Uložiť do galérie</button>
        <p className="text-[13px] text-mist">Obrázok sa uloží len v tomto zariadení.</p>
      </div>
    </div>
  );
}

function Ideas() {
  const { items, addItem, removeItem, award } = useStore();
  const list = items.filter(i => i.kind === 'idea');
  const [text, setText] = useState('');
  const add = async () => {
    if (!text.trim()) return;
    await addItem({ kind: 'idea', title: text.trim() });
    award(5, 'Nový nápad v nápadníku');
    setText('');
  };
  const tints = ['#FF6F91', '#FFC53D', '#5AA9FF', '#3FE0B5', '#9B8CFF', '#FF8A4C'];
  return (
    <div>
      <SectionTitle sub="Nápady na kresby, stavby, vynálezy a príbehy. Žiadny nápad nie je zlý.">Nápadník</SectionTitle>
      <form className="mb-6 flex flex-col gap-3 sm:flex-row" onSubmit={e => { e.preventDefault(); add(); }}>
        <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder="Mám nápad, že…" aria-label="Nový nápad" />
        <button className="btn-primary shrink-0" disabled={!text.trim()}><Plus size={18} /> Pridať</button>
      </form>
      {list.length === 0 ? <Empty>Nápadník čaká na prvý nápad.</Empty> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((n, i) => (
            <div key={n.id} className="relative rounded-2xl p-5 text-void shadow-xl" style={{ background: tints[i % tints.length], transform: `rotate(${((i % 3) - 1) * 1.2}deg)` }}>
              <Lightbulb size={20} className="mb-2 opacity-60" />
              <p className="text-[17px] font-medium leading-snug">{n.title}</p>
              {n.text && <p className="mt-1 text-[15px] opacity-80">{n.text}</p>}
              <div className="mt-3 flex items-center justify-between">
                {n.demo ? <span className="rounded bg-void/80 px-1.5 py-0.5 text-[11px] font-bold uppercase text-nova">Demo</span> : <span />}
                {!n.demo && <button onClick={() => removeItem(n.id)} className="rounded-lg p-2 opacity-60 hover:opacity-100" aria-label="Zmazať nápad"><Trash2 size={17} /></button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Splashes({ crystal }: { crystal: ReturnType<typeof useCrystal> }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] md:block" aria-hidden>
      <svg viewBox="0 0 500 300" className="absolute right-0 top-0 h-full w-full">
        <path d="M300 60 q60 -40 110 0 q50 40 10 90 q-30 40 -90 20 q-60 -20 -50 -60 q5 -30 20 -50z" fill="#FF6F91" opacity=".85" />
        <path d="M200 160 q40 -30 80 0 q30 30 0 60 q-40 25 -75 0 q-25 -30 -5 -60z" fill="#FFC53D" opacity=".85" />
        <path d="M380 180 q30 -20 60 5 q20 25 -5 45 q-30 15 -55 -5 q-15 -25 0 -45z" fill="#5AA9FF" opacity=".85" />
        <circle cx="250" cy="90" r="18" fill="#3FE0B5" /><circle cx="460" cy="120" r="10" fill="#9B8CFF" /><circle cx="330" cy="250" r="12" fill="#FF8A4C" />
        <path d="M150 250 q100 -60 300 -10" stroke="#ffffff55" strokeWidth="10" fill="none" strokeLinecap="round" />
      </svg>
      <div className="pointer-events-auto"><Crystal found={crystal.found} onFind={crystal.collect} className="right-[18%] top-[44%]" size={20} /></div>
    </div>
  );
}

export default function Atelier() {
  const [tab, setTab] = useState<Tab>('galeria');
  const [filter, setFilter] = useState<'vsetko' | 'kresba' | 'malba' | 'doska'>('vsetko');
  const [lb, setLb] = useState<number | null>(null);
  const { items } = useStore();
  const crystal = useCrystal('atelier');
  const art = items.filter(i => i.kind === 'art' && (filter === 'vsetko' || i.artType === filter));

  const scene = (
    <div className="relative mx-auto min-h-[220px] max-w-[1240px] px-4 pb-8 pt-6 sm:px-6">
      <SceneTitle world={W} eyebrow="Martinov ateliér">Galéria Martinových kresieb a malieb – a doska, na ktorej môžeš tvoriť hneď teraz.</SceneTitle>
      <Splashes crystal={crystal} />
      <div className="md:hidden"><Crystal found={crystal.found} onFind={crystal.collect} className="right-6 top-4" size={18} /></div>
    </div>
  );

  return (
    <WorldShell world={W} scene={scene} tab={tab} onTab={setTab}
      tabs={[{ id: 'galeria', label: 'Galéria' }, { id: 'doska', label: 'Kresliaca doska' }, { id: 'napady', label: 'Nápadník' }]}>
      {tab === 'galeria' && (
        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            {([['vsetko', 'Všetko'], ['kresba', 'Kresby'], ['malba', 'Maľby'], ['doska', 'Z kresliacej dosky']] as const).map(([id, l]) => (
              <button key={id} className="pill border-line" aria-pressed={filter === id} onClick={() => setFilter(id)}>{l}</button>
            ))}
          </div>
          {art.length ? <Gallery items={art} onOpen={setLb} caption={i => <span className="text-[13px] text-mist">{i.artType === 'malba' ? 'Maľba' : i.artType === 'doska' ? 'Kresliaca doska' : 'Kresba'}{i.date ? ` · ${i.date}` : ''}</span>} />
            : <Empty>Tu zatiaľ nič nie je. Skús kresliacu dosku – alebo nech rodič odfotí tvoje kresby.</Empty>}
          <Lightbox items={art} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
          {items.some(i => i.kind === 'art' && i.demo) && <p className="mt-4 flex items-center gap-2 text-[13px] text-mist"><DemoTag /> Ukážkové obrázky nahradí rodič skutočnými kresbami.</p>}
        </div>
      )}
      {tab === 'doska' && <DrawingBoard onSaved={() => { setFilter('vsetko'); setTab('galeria'); }} />}
      {tab === 'napady' && <Ideas />}
    </WorldShell>
  );
}
