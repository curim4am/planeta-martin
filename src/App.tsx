import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Rocket, Shield } from 'lucide-react';
import Starfield from './components/Starfield';
import { HUD } from './components/Shell';
import { LogoMark } from './components/Logo';
import { Modal, Toasts } from './components/ui';
import { useRoute, go } from './lib/router';
import { useStore } from './lib/store';
import Home from './worlds/Home';
import Galaxy from './worlds/Galaxy';
import Atelier from './worlds/Atelier';
import Workshop from './worlds/Workshop';
import Cards from './worlds/Cards';
import Tower from './worlds/Tower';
import Expeditions from './worlds/Expeditions';
import Bridge from './worlds/Bridge';
import Parent from './worlds/Parent';

function Intro({ onLaunch }: { onLaunch: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center px-6 text-center" exit={{ opacity: 0, scale: 1.4 }} transition={{ duration: 0.9, ease: [0.6, 0, 0.3, 1] }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 50% at 50% 45%, #1fa7a833, transparent 70%)' }} />
      <div className="relative">
        <motion.div initial={{ scale: 0.4, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }} className="mx-auto w-fit">
          <LogoMark size={132} />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-6 font-display text-[13px] font-medium tracking-[0.35em] text-mist">PLANÉTA</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20, letterSpacing: '0.3em' }} animate={{ opacity: 1, y: 0, letterSpacing: '-0.01em' }} transition={{ delay: 0.75, duration: 1 }}
          className="text-[56px] font-black leading-none sm:text-[96px]">MARTIN</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="mx-auto mt-5 max-w-[36ch] text-[18px] text-mist">
          Svet, ktorý objavuje, kreslí, stavia a počíta jeden veliteľ.
        </motion.p>
        <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7 }} onClick={onLaunch}
          className="btn-primary relative mt-9 !min-h-[60px] !rounded-full !px-9 text-[18px]">
          <span className="absolute inset-0 rounded-full bg-aurora" style={{ animation: 'pulse-ring 2.2s ease-out infinite' }} />
          <Rocket size={22} className="relative" /> <span className="relative">Odštartovať</span>
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function App() {
  const route = useRoute();
  const { settings } = useStore();
  const [intro, setIntro] = useState(() => { try { return !sessionStorage.getItem('pm.launched') && route === 'domov'; } catch { return true; } });
  const [warp, setWarp] = useState(false);
  const [rest, setRest] = useState(false);

  const launch = () => {
    setWarp(true);
    try { sessionStorage.setItem('pm.launched', '1'); } catch { /* */ }
    setTimeout(() => setIntro(false), 650);
    setTimeout(() => setWarp(false), 1500);
  };

  // Jemná pripomienka prestávky po 25 minútach (rodič ju môže vypnúť)
  useEffect(() => {
    if (!settings.breakReminder) return;
    const t = setTimeout(() => setRest(true), 25 * 60 * 1000);
    return () => clearTimeout(t);
  }, [settings.breakReminder]);

  const page = (() => {
    switch (route) {
      case 'galaxia': return <Galaxy key="g" />;
      case 'atelier': return <Atelier key="a" />;
      case 'dielna': return <Workshop key="d" />;
      case 'karty': return <Cards key="k" />;
      case 'veza': return <Tower key="v" />;
      case 'expedicie': return <Expeditions key="e" />;
      case 'mostik': return <Bridge key="m" />;
      case 'rodic': return <Parent key="r" />;
      default: return <Home key="h" />;
    }
  })();

  return (
    <>
      <Starfield warp={warp} />
      <AnimatePresence>{intro && <Intro key="intro" onLaunch={launch} />}</AnimatePresence>
      {!intro && (
        <>
          <HUD />
          <AnimatePresence mode="wait">{page}</AnimatePresence>
          <footer className="border-t border-line/40 py-8 text-center text-sm text-mist">
            <p>Planéta Martin · súkromný svet bez reklám a sledovania · všetko sa ukladá iba v tomto zariadení</p>
            <button onClick={() => go('rodic')} className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-mist/80 hover:text-ice"><Shield size={15} /> Rodičovská zóna</button>
          </footer>
        </>
      )}
      <Toasts />
      <Modal open={rest} onClose={() => setRest(false)} title="Kapitán, čas na prestávku?">
        <p className="text-mist">Už nejaký čas objavuješ. Planéta tu na teba počká – nič sa nestratí. Čo tak sa napiť, pretiahnuť sa alebo nakresliť niečo na papier?</p>
        <button className="btn-primary mt-5 w-full" onClick={() => setRest(false)}>Dobre, o chvíľu sa vrátim</button>
      </Modal>
    </>
  );
}
