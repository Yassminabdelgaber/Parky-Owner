import { useMemo } from "react";

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function makeLayer(seed, { minH, maxH, minW, maxW, windows }) {
  const r = rng(seed);
  const items = [];
  const lit = [];
  const blink = [];
  let x = -20;
  while (x < 1460) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() * (maxH - minH);
    const y = 400 - h;
    items.push({ x, y, w, h, top: r() > 0.72 ? (r() > 0.5 ? "spire" : "step") : "flat" });
    if (windows) {
      for (let wx = x + 7; wx < x + w - 9; wx += 11) {
        for (let wy = y + 12; wy < 392; wy += 15) {
          const v = r();
          if (v > 0.8) lit.push(`M${wx.toFixed(1)} ${wy.toFixed(1)}h4v6h-4z`);
          else if (v > 0.775 && blink.length < 26) blink.push({ x: wx, y: wy, d: (r() * 6).toFixed(2) });
        }
      }
    }
    x += w + (r() > 0.6 ? 6 + r() * 14 : 1);
  }
  return { items, lit: lit.join(""), blink };
}

function Buildings({ items }) {
  return items.map((b, i) => (
    <g key={i}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h + 2} />
      {b.top === "spire" && <rect x={b.x + b.w / 2 - 1.2} y={b.y - 26} width="2.4" height="28" />}
      {b.top === "step" && <rect x={b.x + b.w * 0.22} y={b.y - 14} width={b.w * 0.56} height="16" />}
    </g>
  ));
}

export default function Skyline() {
  const far = useMemo(() => makeLayer(7, { minH: 80, maxH: 210, minW: 26, maxW: 54, windows: false }), []);
  const mid = useMemo(() => makeLayer(21, { minH: 110, maxH: 270, minW: 34, maxW: 70, windows: true }), []);
  const near = useMemo(() => makeLayer(99, { minH: 50, maxH: 150, minW: 46, maxW: 96, windows: true }), []);

  return (
    <>
      <svg className="hs-sky hs-sky--far" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g fill="#7a2a4c" opacity="0.5"><Buildings items={far.items} /></g>
      </svg>

      <svg className="hs-sky hs-sky--mid" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g fill="#4a1627"><Buildings items={mid.items} /></g>
        {/* Cairo Tower nod */}
        <g fill="#4a1627">
          <path d="M984 400 L992 250 L1008 250 L1016 400 Z" />
          <ellipse cx="1000" cy="236" rx="22" ry="13" />
          <rect x="997" y="196" width="6" height="42" />
          <rect x="999" y="170" width="2" height="30" />
        </g>
        <path d={mid.lit} fill="#f4b97a" opacity="0.5" />
        {mid.blink.map((w, i) => (
          <rect key={i} className="hs-win" x={w.x} y={w.y} width="4" height="6" fill="#ffd9a8" style={{ animationDelay: `${w.d}s` }} />
        ))}
      </svg>

      <svg className="hs-sky hs-sky--near" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g fill="#2a0d17"><Buildings items={near.items} /></g>
        <path d={near.lit} fill="#ffd9a8" opacity="0.55" />
        {near.blink.map((w, i) => (
          <rect key={i} className="hs-win" x={w.x} y={w.y} width="4" height="6" fill="#fff1d6" style={{ animationDelay: `${w.d}s` }} />
        ))}
      </svg>
    </>
  );
}
