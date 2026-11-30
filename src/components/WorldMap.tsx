import { useMemo } from 'react';
import { geoEqualEarth, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import { motion } from 'framer-motion';

// Mapové dáta: Natural Earth (public domain) cez balík world-atlas.
const LAND = feature(land110 as never, (land110 as never as { objects: { land: never } }).objects.land);
const VW = 960, VH = 500;

export interface Pin { id: string; lat: number; lon: number; color: string; label: string; ring?: boolean }

export default function WorldMap({ pins, selected, onPin, onPick, pickMode = false }: {
  pins: Pin[]; selected?: string | null; onPin?: (id: string) => void; onPick?: (lat: number, lon: number) => void; pickMode?: boolean;
}) {
  const { proj, land, grat, sphere } = useMemo(() => {
    const proj = geoEqualEarth().fitExtent([[8, 8], [VW - 8, VH - 8]], { type: 'Sphere' } as never);
    const path = geoPath(proj);
    return { proj, land: path(LAND as never) ?? '', grat: path(geoGraticule10()) ?? '', sphere: path({ type: 'Sphere' } as never) ?? '' };
  }, []);

  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!pickMode || !onPick) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const ll = proj.invert?.([p.x, p.y]);
    if (ll && isFinite(ll[0]) && isFinite(ll[1])) onPick(Math.round(ll[1] * 10) / 10, Math.round(ll[0] * 10) / 10);
  };

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={`block h-auto w-full ${pickMode ? 'cursor-crosshair' : ''}`} onClick={click} role="img" aria-label="Mapa sveta">
      <defs>
        <radialGradient id="sea" cx="50%" cy="45%" r="65%"><stop offset="0" stopColor="#13306b" /><stop offset="1" stopColor="#0a1636" /></radialGradient>
        <linearGradient id="landg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b4a8c" /><stop offset="1" stopColor="#1e3670" /></linearGradient>
      </defs>
      <path d={sphere} fill="url(#sea)" stroke="#5AA9FF33" />
      <path d={grat} fill="none" stroke="#ffffff10" />
      <path d={land} fill="url(#landg)" stroke="#7fa8ff55" strokeWidth=".6" />
      {pins.map(p => {
        const xy = proj([p.lon, p.lat]); if (!xy) return null;
        const sel = selected === p.id;
        return (
          <g key={p.id} transform={`translate(${xy[0]} ${xy[1]})`} onClick={e => { e.stopPropagation(); onPin?.(p.id); }} className="cursor-pointer" role="button" aria-label={p.label}>
            <circle r="16" fill="transparent" />
            {p.ring && <circle r="9" fill="none" stroke={p.color} strokeWidth="2" opacity=".5"><animate attributeName="r" values="6;16" dur="2.2s" repeatCount="indefinite" /><animate attributeName="opacity" values=".7;0" dur="2.2s" repeatCount="indefinite" /></circle>}
            <motion.circle initial={{ r: 0 }} animate={{ r: sel ? 9 : 6.5 }} fill={p.color} stroke="#060914" strokeWidth="2.5" />
            {sel && <text y="-16" textAnchor="middle" fontSize="15" fontWeight="600" fill="#EAF0FF" stroke="#060914" strokeWidth="4" paintOrder="stroke" fontFamily="Lexend, sans-serif">{p.label}</text>}
          </g>
        );
      })}
    </svg>
  );
}
