import { useEffect, useRef } from 'react';

/** Hviezdne pozadie s jemnou paralaxou. `warp` = hyperskok pri štarte. */
export default function Starfield({ warp = false, density = 1 }: { warp?: boolean; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const warpRef = useRef(warp);
  warpRef.current = warp;

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, speed = 0;
    let mx = 0, my = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type S = { x: number; y: number; z: number; tw: number; hue: number };
    let stars: S[] = [];

    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 2600 * density);
      stars = Array.from({ length: n }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), tw: Math.random() * Math.PI * 2, hue: Math.random() }));
    };
    const onMove = (e: PointerEvent) => { mx = (e.clientX / w - 0.5); my = (e.clientY / h - 0.5); };

    const draw = (t: number) => {
      speed += ((warpRef.current ? 0.045 : 0.0006) - speed) * 0.05;
      ctx.fillStyle = warpRef.current ? 'rgba(6,9,20,0.35)' : '#060914';
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2 - mx * 30, cy = h / 2 - my * 30;
      for (const s of stars) {
        if (!reduce) s.z -= speed;
        if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        const k = 0.5 / s.z;
        const x = cx + s.x * w * k * 0.6, y = cy + s.y * h * k * 0.6;
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) { s.z = 1; continue; }
        const size = (1 - s.z) * 2.1 + 0.2;
        const a = (0.45 + 0.55 * Math.sin(t / 900 + s.tw)) * (1 - s.z * 0.6);
        const col = s.hue > 0.92 ? `rgba(255,170,120,${a})` : s.hue > 0.84 ? `rgba(150,220,255,${a})` : `rgba(235,240,255,${a})`;
        if (speed > 0.004) {
          const k2 = 0.5 / (s.z + speed * 4);
          ctx.strokeStyle = col; ctx.lineWidth = size;
          ctx.beginPath(); ctx.moveTo(cx + s.x * w * k2 * 0.6, cy + s.y * h * k2 * 0.6); ctx.lineTo(x, y); ctx.stroke();
        } else {
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', onMove); };
  }, [density]);

  return <canvas ref={ref} aria-hidden className="fixed inset-0 -z-10 h-full w-full" />;
}
