import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Check, Copy, Download, ImagePlus, Lock, LogOut, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useStore } from '../lib/store';
import { compressImage, hashPin } from '../lib/image';
import WorldMap from '../components/WorldMap';
import { ELEMENTS } from './Cards';
import { CATS } from './Expeditions';
import type { AdventureCat, Element, Item, ItemKind } from '../lib/types';
import { SectionTitle } from '../components/ui';

const KINDS: { id: ItemKind; label: string; hint: string; photo: boolean }[] = [
  { id: 'astro', label: 'Astrofotka', hint: 'Fotka z DwarfLab', photo: true },
  { id: 'discovery', label: 'Vesmírny objav', hint: 'Zápis do denníka objavov', photo: false },
  { id: 'art', label: 'Kresba / maľba', hint: 'Fotka Martinovho výtvoru', photo: true },
  { id: 'lego', label: 'LEGO stavba', hint: 'Fotka na výstavu', photo: true },
  { id: 'card', label: 'Kartička', hint: 'Do albumu (aj s fotkou)', photo: true },
  { id: 'adventure', label: 'Dobrodružstvo', hint: 'Hory, lyže, more, chata…', photo: true },
  { id: 'place', label: 'Miesto na mape', hint: 'Navštívené alebo vysnívané', photo: false },
];
const KIND_LABEL = Object.fromEntries(KINDS.map(k => [k.id, k.label])) as Record<ItemKind, string>;

function PinGate({ onOk }: { onOk: () => void }) {
  const { settings, setSettings } = useStore();
  const setup = !settings.pinHash;
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    setErr('');
    if (!/^\d{4,6}$/.test(pin)) return setErr('PIN musí mať 4 až 6 číslic.');
    if (setup) {
      if (pin !== pin2) return setErr('PIN kódy sa nezhodujú.');
      setSettings({ pinHash: await hashPin(pin) }); onOk();
    } else if ((await hashPin(pin)) === settings.pinHash) onOk();
    else { setErr('Nesprávny PIN.'); setPin(''); }
  };
  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-14">
      <div className="panel p-7">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-aurora/15 text-aurora"><Lock /></span>
        <h1 className="mt-5 text-[28px] font-black">Rodičovská zóna</h1>
        <p className="mt-2 text-mist">{setup ? 'Nastavte PIN, ktorý pozná iba rodič. Chráni pridávanie a mazanie obsahu.' : 'Zadajte rodičovský PIN.'}</p>
        <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); submit(); }}>
          <div><label className="label" htmlFor="pin">{setup ? 'Nový PIN' : 'PIN'}</label><input id="pin" type="password" inputMode="numeric" autoComplete="off" className="input font-display text-2xl tracking-[0.4em]" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} autoFocus /></div>
          {setup && <div><label className="label" htmlFor="pin2">Zopakujte PIN</label><input id="pin2" type="password" inputMode="numeric" autoComplete="off" className="input font-display text-2xl tracking-[0.4em]" value={pin2} onChange={e => setPin2(e.target.value.replace(/\D/g, '').slice(0, 6))} /></div>}
          {err && <p className="text-[#FF6F91]">{err}</p>}
          <button className="btn-primary w-full">{setup ? 'Nastaviť PIN a vstúpiť' : 'Vstúpiť'}</button>
        </form>
        <p className="mt-5 text-[13px] text-mist">PIN sa ukladá iba ako odtlačok (hash) v tomto prehliadači. Ak ho zabudnete, dá sa obnoviť vymazaním údajov stránky v prehliadači.</p>
      </div>
    </div>
  );
}

type Form = { title: string; text: string; date: string; artType: 'kresba' | 'malba'; pieces: string; element: Element; rarity: 1 | 2 | 3; hp: string; category: AdventureCat; status: 'visited' | 'dream'; lat: string; lon: string };
const EMPTY: Form = { title: '', text: '', date: '', artType: 'kresba', pieces: '', element: 'elektrina', rarity: 1, hp: '', category: 'hory', status: 'visited', lat: '', lon: '' };

function AddContent() {
  const { addItem, notify } = useStore();
  const [kind, setKind] = useState<ItemKind>('art');
  const [f, setF] = useState<Form>(EMPTY);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const K = KINDS.find(k => k.id === kind)!;
  const previews = useMemo(() => files.map(fl => URL.createObjectURL(fl)), [files]);

  const valid = f.title.trim() && (kind !== 'place' || (f.lat !== '' && f.lon !== ''));
  const save = async () => {
    if (!valid) return;
    setBusy(true);
    try {
      const base: Omit<Item, 'id' | 'createdAt'> = {
        kind, title: f.title.trim(), text: f.text.trim() || undefined, date: f.date.trim() || undefined,
        ...(kind === 'art' && { artType: f.artType }),
        ...(kind === 'lego' && { pieces: Number(f.pieces) || undefined }),
        ...(kind === 'card' && { element: f.element, rarity: f.rarity, hp: Number(f.hp) || undefined }),
        ...(kind === 'adventure' && { category: f.category }),
        ...(kind === 'place' && { status: f.status, lat: Number(f.lat), lon: Number(f.lon) }),
      };
      if (K.photo && files.length) {
        for (let n = 0; n < files.length; n++) {
          const image = await compressImage(files[n]);
          await addItem({ ...base, title: files.length > 1 ? `${base.title} ${n + 1}` : base.title, image });
        }
      } else await addItem(base);
      notify({ kind: 'info', title: 'Uložené', sub: `${K.label} je v Martinovom svete.` });
      setF({ ...EMPTY, category: f.category, status: f.status }); setFiles([]);
    } catch (e) {
      notify({ kind: 'info', title: 'Nepodarilo sa uložiť', sub: String((e as Error).message ?? e) });
    } finally { setBusy(false); }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {KINDS.map(k => (
          <button key={k.id} onClick={() => setKind(k.id)} className={`rounded-2xl border p-3 text-left ${kind === k.id ? 'border-aurora bg-aurora/10' : 'border-line bg-white/[0.03] hover:bg-white/[0.06]'}`}>
            <span className="block font-semibold">{k.label}</span><span className="block text-[13px] text-mist">{k.hint}</span>
          </button>
        ))}
      </div>
      <form className="panel space-y-4 p-6" onSubmit={e => { e.preventDefault(); save(); }}>
        <h3 className="text-xl font-bold">Pridať: {K.label}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="p-t">Názov *</label><input id="p-t" className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></div>
          <div><label className="label" htmlFor="p-d">Dátum alebo obdobie</label><input id="p-d" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} placeholder="napr. február 2026" /></div>
        </div>
        <div><label className="label" htmlFor="p-x">Popis / Martinove slová</label><textarea id="p-x" rows={3} className="input" value={f.text} onChange={e => setF({ ...f, text: e.target.value })} /></div>

        {kind === 'art' && <div className="flex gap-2">{(['kresba', 'malba'] as const).map(a => <button type="button" key={a} onClick={() => setF({ ...f, artType: a })} className={`pill border-line`} aria-pressed={f.artType === a}>{a === 'kresba' ? 'Kresba' : 'Maľba'}</button>)}</div>}
        {kind === 'lego' && <div className="max-w-[200px]"><label className="label" htmlFor="p-pc">Počet kociek</label><input id="p-pc" inputMode="numeric" className="input" value={f.pieces} onChange={e => setF({ ...f, pieces: e.target.value.replace(/\D/g, '') })} /></div>}
        {kind === 'card' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">{(Object.keys(ELEMENTS) as Element[]).map(e => <button type="button" key={e} onClick={() => setF({ ...f, element: e })} className="pill border-line" aria-pressed={f.element === e}><span className="h-3 w-3 rounded-full" style={{ background: ELEMENTS[e].color }} />{ELEMENTS[e].name}</button>)}</div>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-[140px]"><label className="label" htmlFor="p-hp">HP</label><input id="p-hp" inputMode="numeric" className="input" value={f.hp} onChange={e => setF({ ...f, hp: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></div>
              <div className="flex gap-2">{([1, 2, 3] as const).map(r => <button type="button" key={r} onClick={() => setF({ ...f, rarity: r })} className="pill border-line" aria-pressed={f.rarity === r}>{'★'.repeat(r)}</button>)}</div>
            </div>
          </div>
        )}
        {kind === 'adventure' && <div className="flex flex-wrap gap-2">{(Object.keys(CATS) as AdventureCat[]).map(c => <button type="button" key={c} onClick={() => setF({ ...f, category: c })} className="pill border-line" aria-pressed={f.category === c}>{CATS[c].name}</button>)}</div>}
        {kind === 'place' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <button type="button" className="pill border-line" aria-pressed={f.status === 'visited'} onClick={() => setF({ ...f, status: 'visited' })}>Martin tu bol</button>
              <button type="button" className="pill border-line" aria-pressed={f.status === 'dream'} onClick={() => setF({ ...f, status: 'dream' })}>Chce sem ísť</button>
            </div>
            <p className="text-[14px] text-mist">Kliknite do mapy – stačí približne (región, nie adresa).</p>
            <div className="overflow-hidden rounded-2xl border border-line">
              <WorldMap pickMode onPick={(lat, lon) => setF(cur => ({ ...cur, lat: String(lat), lon: String(lon) }))}
                pins={f.lat !== '' ? [{ id: 'new', lat: Number(f.lat), lon: Number(f.lon), color: f.status === 'dream' ? '#FF8A4C' : '#3FF0C9', label: f.title || 'Nový bod' }] : []} selected="new" />
            </div>
            <div className="grid max-w-sm grid-cols-2 gap-3">
              <div><label className="label" htmlFor="p-lat">Zem. šírka</label><input id="p-lat" className="input" value={f.lat} onChange={e => setF({ ...f, lat: e.target.value })} /></div>
              <div><label className="label" htmlFor="p-lon">Zem. dĺžka</label><input id="p-lon" className="input" value={f.lon} onChange={e => setF({ ...f, lon: e.target.value })} /></div>
            </div>
          </div>
        )}
        {K.photo && (
          <div>
            <label className="flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white/[0.02] p-4 text-center hover:bg-white/[0.05]">
              <ImagePlus className="text-aurora" />
              <span className="font-semibold">{files.length ? `Vybraté fotky: ${files.length}` : 'Vybrať fotky (aj viac naraz)'}</span>
              <span className="text-[13px] text-mist">Fotky sa zmenšia a odstráni sa z nich poloha (GPS). Zostávajú iba v tomto zariadení.</span>
              <input type="file" accept="image/*" multiple className="sr-only" onChange={e => setFiles(Array.from(e.target.files ?? []))} />
            </label>
            {previews.length > 0 && <div className="mt-3 flex gap-2 overflow-x-auto">{previews.map(p => <img key={p} src={p} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />)}</div>}
          </div>
        )}
        <button className="btn-primary" disabled={!valid || busy}>{busy ? 'Ukladám…' : <><Check size={18} /> Uložiť</>}</button>
      </form>
    </div>
  );
}

function Manage() {
  const { ownItems, removeItem } = useStore();
  const [filter, setFilter] = useState<ItemKind | 'all'>('all');
  const [confirm, setConfirm] = useState<string | null>(null);
  const list = ownItems.filter(i => filter === 'all' || i.kind === filter);
  return (
    <div>
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        <button className="pill shrink-0 border-line" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Všetko ({ownItems.length})</button>
        {KINDS.map(k => <button key={k.id} className="pill shrink-0 border-line" aria-pressed={filter === k.id} onClick={() => setFilter(k.id)}>{k.label}</button>)}
        <button className="pill shrink-0 border-line" aria-pressed={filter === 'idea'} onClick={() => setFilter('idea')}>Nápady</button>
      </div>
      {list.length === 0 ? <p className="text-mist">Zatiaľ žiadny vlastný obsah v tejto kategórii.</p> : (
        <ul className="space-y-2">
          {list.map(i => (
            <li key={i.id} className="panel-soft flex items-center gap-3 p-2.5">
              <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white/5">{i.image && <img src={i.image} alt="" className="h-full w-full object-cover" />}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{i.title}</span><span className="block text-[13px] text-mist">{KIND_LABEL[i.kind] ?? 'Nápad'}{i.date ? ` · ${i.date}` : ''}</span></span>
              {confirm === i.id ? (
                <span className="flex gap-2"><button className="btn !min-h-[44px] bg-[#FF3D6E] px-3 text-white" onClick={() => { removeItem(i.id); setConfirm(null); }}>Zmazať</button><button className="btn-ghost !min-h-[44px] px-3" onClick={() => setConfirm(null)}>Nie</button></span>
              ) : <button className="btn-ghost !min-h-[44px] !px-3" onClick={() => setConfirm(i.id)} aria-label="Zmazať"><Trash2 size={18} /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Toggle({ on, onChange, label, desc }: { on: boolean; onChange: (v: boolean) => void; label: string; desc: string }) {
  return (
    <button onClick={() => onChange(!on)} role="switch" aria-checked={on} className="panel-soft flex w-full items-center justify-between gap-4 p-4 text-left">
      <span><span className="block font-semibold">{label}</span><span className="block text-[14px] text-mist">{desc}</span></span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? 'bg-aurora' : 'bg-white/15'}`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${on ? 'left-7' : 'left-1'}`} /></span>
    </button>
  );
}

function SettingsTab({ lock }: { lock: () => void }) {
  const { settings, setSettings, resetProgress, notify } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="max-w-2xl space-y-3">
      <Toggle on={settings.showDemo} onChange={v => setSettings({ showDemo: v })} label="Zobrazovať ukážkový obsah" desc="Demo položky (označené DEMO) vypnite, keď pridáte skutočné fotky a výtvory." />
      <Toggle on={settings.breakReminder} onChange={v => setSettings({ breakReminder: v })} label="Pripomienka prestávky" desc="Po 25 minútach jemne navrhne pauzu." />
      <div className="panel-soft p-4">
        <p className="font-semibold">Vynulovať postup</p>
        <p className="text-[14px] text-mist">Zmaže XP, odznaky, kryštály a výzvy. Obsah (fotky, kresby, karty) zostane.</p>
        {confirm ? (
          <div className="mt-3 flex gap-2"><button className="btn bg-[#FF3D6E] text-white" onClick={() => { resetProgress(); setConfirm(false); notify({ kind: 'info', title: 'Postup vynulovaný' }); }}>Áno, vynulovať</button><button className="btn-ghost" onClick={() => setConfirm(false)}>Zrušiť</button></div>
        ) : <button className="btn-ghost mt-3" onClick={() => setConfirm(true)}>Vynulovať postup…</button>}
      </div>
      <div className="flex flex-wrap gap-2 pt-2">
        <button className="btn-ghost" onClick={() => { setSettings({ pinHash: undefined }); lock(); }}>Zmeniť PIN</button>
        <button className="btn-ghost" onClick={lock}><LogOut size={18} /> Zamknúť zónu</button>
      </div>
    </div>
  );
}

function Backup() {
  const { exportAll, importAll, notify } = useStore();
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState('');
  const make = () => { setText(exportAll()); setCopied(false); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { notify({ kind: 'info', title: 'Kopírovanie nebolo povolené', sub: 'Označte text a skopírujte ho ručne.' }); } };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = `planeta-martin-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  const doImport = async (json: string) => {
    try { const n = await importAll(json); notify({ kind: 'info', title: 'Záloha obnovená', sub: `Položiek: ${n}` }); setPaste(''); }
    catch (e) { notify({ kind: 'info', title: 'Import zlyhal', sub: (e as Error).message }); }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="panel p-6">
        <h3 className="text-xl font-bold">Vytvoriť zálohu</h3>
        <p className="mt-1 text-mist">Všetko je uložené iba v tomto prehliadači. Záloha umožní preniesť Martinov svet do iného zariadenia.</p>
        <button className="btn-primary mt-4" onClick={make}><Download size={18} /> Pripraviť zálohu</button>
        {text && <>
          <textarea readOnly value={text.length > 4000 ? text.slice(0, 4000) + '…' : text} rows={5} className="input mt-4 font-mono text-[12px]" aria-label="Záloha" />
          <p className="mt-1 text-[13px] text-mist">Veľkosť: {(text.length / 1024).toFixed(0)} kB</p>
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn-ghost" onClick={copy}>{copied ? <><Check size={18} /> Skopírované</> : <><Copy size={18} /> Kopírovať celú zálohu</>}</button><button className="btn-ghost" onClick={download}><Download size={18} /> Stiahnuť súbor</button></div>
          <p className="mt-2 text-[13px] text-mist">Ak sťahovanie nefunguje (napr. v náhľade), použite kopírovanie.</p>
        </>}
      </div>
      <div className="panel p-6">
        <h3 className="text-xl font-bold">Obnoviť zo zálohy</h3>
        <p className="mt-1 text-mist">Nahradí aktuálny obsah a postup obsahom zálohy.</p>
        <label className="btn-ghost mt-4 cursor-pointer"><Upload size={18} /> Vybrať súbor zálohy<input type="file" accept="application/json,.json" className="sr-only" onChange={async e => { const fl = e.target.files?.[0]; if (fl) doImport(await fl.text()); }} /></label>
        <textarea value={paste} onChange={e => setPaste(e.target.value)} rows={4} className="input mt-4 font-mono text-[12px]" placeholder="…alebo sem vložte text zálohy" aria-label="Vložiť zálohu" />
        <button className="btn-ghost mt-3" disabled={!paste.trim()} onClick={() => doImport(paste)}>Obnoviť z vloženého textu</button>
      </div>
    </div>
  );
}

export default function Parent() {
  const [ok, setOk] = useState(false);
  const [tab, setTab] = useState<'pridat' | 'sprava' | 'nastavenia' | 'zaloha'>('pridat');
  if (!ok) return <PinGate onOk={() => setOk(true)} />;
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-[1240px] px-4 pb-24 pt-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionTitle sub="Tu pridávate skutočné fotky, výtvory a zážitky. Martin ich uvidí vo svojich svetoch.">Rodičovská zóna</SectionTitle>
        <div className="panel-soft flex max-w-md items-start gap-3 p-4 text-[14px] text-mist">
          <ShieldCheck className="mt-0.5 shrink-0 text-aurora" size={20} />
          <span>Žiadne účty, reklamy, chat ani sledovanie. Nič sa neodosiela na internet. Stránka nezobrazuje školu, adresu ani presnú polohu.</span>
        </div>
      </div>
      <div className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-line pb-2" role="tablist">
        {([['pridat', 'Pridať obsah'], ['sprava', 'Spravovať'], ['nastavenia', 'Nastavenia'], ['zaloha', 'Záloha']] as const).map(([id, l]) => (
          <button key={id} role="tab" aria-selected={tab === id} className="pill shrink-0" onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>
      {tab === 'pridat' && <AddContent />}
      {tab === 'sprava' && <Manage />}
      {tab === 'nastavenia' && <SettingsTab lock={() => setOk(false)} />}
      {tab === 'zaloha' && <Backup />}
    </motion.main>
  );
}
