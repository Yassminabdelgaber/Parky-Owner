import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import { Pin, Calendar, Card, Car as CarIcon, Check } from "../Icons/Icons.jsx";
import TopCar from "../TopCar.jsx";
import "./Journey.css";

const ICONS = [Pin, Calendar, Card, CarIcon];

/* Two road layouts: wide (desktop) and tall (phones). */
const LAYOUTS = {
  wide: {
    W: 1200, H: 680,
    d: "M 10 560 C 160 560, 210 330, 400 330 S 610 565, 800 520 S 1010 250, 1200 270",
    stops: [0.17, 0.4, 0.66, 0.9],
    grid: [12, 7],
    river: "M -40 90 C 280 190, 640 20, 1240 120",
  },
  tall: {
    W: 400, H: 760,
    d: "M 90 14 C 90 120, 310 110, 310 230 S 90 330, 90 440 S 310 540, 310 640 S 200 730, 200 760",
    stops: [0.14, 0.38, 0.64, 0.9],
    grid: [5, 10],
    river: "M -20 300 C 120 360, 260 250, 420 330",
  },
};

/* scroll progress -> road progress (car pauses at every stop) */
const ARRIVE = [0.14, 0.37, 0.6, 0.83];
const DWELL = 0.09;
function roadAt(sp, stops) {
  const pts = [[0, 0.02]];
  ARRIVE.forEach((a, i) => {
    pts.push([a, stops[i]]);
    if (i < 3) pts.push([a + DWELL, stops[i]]);
  });
  pts.push([1, stops[3]]);
  for (let i = 1; i < pts.length; i++) {
    if (sp <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const k = x1 === x0 ? 1 : (sp - x0) / (x1 - x0);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease
      return y0 + (y1 - y0) * (y0 === y1 ? k : 0.35 * k + 0.65 * e);
    }
  }
  return stops[3];
}

function useMedia(q) {
  const [m, setM] = useState(() => (typeof window !== "undefined" ? window.matchMedia(q).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return m;
}

function blocks(W, H, [cols, rows]) {
  let s = 5;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out = [];
  const cw = W / cols, ch = H / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      if (r() < 0.18) continue;
      const w = cw * (0.5 + r() * 0.35), h = ch * (0.45 + r() * 0.35);
      out.push({ x: i * cw + (cw - w) / 2, y: j * ch + (ch - h) / 2, w, h });
    }
  return out;
}

export default function Journey() {
  const { t, isRTL } = useLang();
  const j = t.journey;
  const tall = useMedia("(max-width: 760px)");
  const L = tall ? LAYOUTS.tall : LAYOUTS.wide;

  const secRef = useRef(null);
  const pathRef = useRef(null);
  const carRef = useRef(null);
  const trailRef = useRef(null);
  const geo = useRef({ len: 0, stops: [] });
  const imgRef = useRef(null);

  const [pins, setPins] = useState([]);
  const [active, setActive] = useState(-1);
  const [arrived, setArrived] = useState(false);

  const bl = useMemo(() => blocks(L.W, L.H, L.grid), [L]);
  const mx = (x) => (isRTL ? L.W - x : x);

  /* measure road + place pins */
  useLayoutEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    geo.current.len = len;
    setPins(
      L.stops.map((f) => {
        const pt = p.getPointAtLength(len * f);
        const a = p.getPointAtLength(len * Math.max(0, f - 0.01));
        const b = p.getPointAtLength(len * Math.min(1, f + 0.01));
        const tx = b.x - a.x, ty = b.y - a.y, n = Math.hypot(tx, ty) || 1;
        let nx = -ty / n, ny = tx / n;
        // keep every pin beside the road, never under the car
        if (L === LAYOUTS.wide ? ny > 0 : nx * (L.W / 2 - pt.x) < 0) { nx = -nx; ny = -ny; }
        const off = L === LAYOUTS.wide ? 66 : 56;
        const px = pt.x + nx * off, py = pt.y + ny * off;
        return { x: (mx(px) / L.W) * 100, y: (py / L.H) * 100 };
      })
    );
    update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L, isRTL]);

  const update = () => {
    const sec = secRef.current, p = pathRef.current;
    if (!sec || !p || !geo.current.len) return;
    const r = sec.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const sp = Math.min(1, Math.max(0, -r.top / total));
    const f = roadAt(sp, L.stops);
    const len = geo.current.len;
    const a = p.getPointAtLength(len * f);
    const b = p.getPointAtLength(len * Math.min(1, f + 0.008));
    const c = p.getPointAtLength(len * Math.max(0, f - 0.008));
    const dx = (isRTL ? -1 : 1) * (b.x - c.x);
    const car = carRef.current;
    if (car) {
      car.style.left = `${(mx(a.x) / L.W) * 100}%`;
      car.style.top = `${(a.y / L.H) * 100}%`;
      car.style.transform = "translate(-50%, -50%)";
      if (imgRef.current) imgRef.current.style.transform = `rotate(${(Math.atan2(b.y - c.y, dx) * 180) / Math.PI}deg)`;
    }
    if (trailRef.current) trailRef.current.style.strokeDashoffset = String(1 - f);
    let idx = -1;
    ARRIVE.forEach((x, i) => { if (sp >= x - 0.025) idx = i; });
    setActive((o) => (o === idx ? o : idx));
    const done = sp >= ARRIVE[3] - 0.005;
    setArrived((o) => (o === done ? o : done));
  };

  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    on();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L, isRTL]);

  const cur = j.steps[Math.max(active, 0)];
  const CurIcon = ICONS[Math.max(active, 0)];

  return (
    <section className="jr" id="how" ref={secRef}>
      <div className="jr__sticky">
        <header className="jr__head">
          <span className={`jr__title ${arrived ? "is-done" : ""}`} key={arrived ? "d" : "t"}>
            {arrived ? j.done : j.title}
          </span>
          <ol className="jr__dots" aria-hidden="true">
            {j.steps.map((_, i) => (
              <li key={i} className={i < active ? "is-done" : i === active ? "is-active" : ""} />
            ))}
          </ol>
        </header>

        <div className={`jr__stage ${tall ? "is-tall" : ""}`} style={{ "--ar": `${L.W} / ${L.H}` }}>
          <svg viewBox={`0 0 ${L.W} ${L.H}`} className="jr__map" aria-hidden="true">
            <defs>
              <linearGradient id="jr-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#3a1224" />
                <stop offset="1" stopColor="#5c1a30" />
              </linearGradient>
              <linearGradient id="jr-trail" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffd9a8" />
                <stop offset="1" stopColor="#e0587f" />
              </linearGradient>
              <filter id="jr-blur"><feGaussianBlur stdDeviation="9" /></filter>
            </defs>
            <rect width={L.W} height={L.H} fill="url(#jr-bg)" />
            <g transform={isRTL ? `translate(${L.W} 0) scale(-1 1)` : undefined}>
              <g className="jr__blocks">
                {bl.map((b, i) => (
                  <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="10" />
                ))}
              </g>
              <path d={L.river} className="jr__river" />
              <path d={L.d} className="jr__glow" filter="url(#jr-blur)" />
              <path d={L.d} className="jr__edge" />
              <path ref={pathRef} d={L.d} className="jr__road" />
              <path d={L.d} className="jr__lane" />
              <path ref={trailRef} d={L.d} pathLength="1" className="jr__trail" style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
            </g>
          </svg>

          {pins.map((p, i) => {
            const Icon = ICONS[i];
            const st = i < active || (i === active && arrived && i === 3) ? "is-done" : i === active ? "is-active" : "";
            return (
              <div key={i} className={`jr__pin ${st} is-above`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                <span className="jr__bulb">
                  <span className="jr__ic">{st === "is-done" ? <Check width={20} height={20} /> : <Icon width={20} height={20} />}</span>
                  <i className="jr__pulse" />
                </span>
                {i === 3 && <span className="jr__flag" aria-hidden="true" />}
                <div className="jr__card">
                  <small>0{i + 1}</small>
                  <b>{j.steps[i].t}</b>
                  <span>{j.steps[i].s}</span>
                </div>
              </div>
            );
          })}

          <div className="jr__car" ref={carRef} aria-hidden="true">
            <div ref={imgRef}><TopCar color="#f2a48d" /></div>
          </div>
        </div>

        <div className="jr__cap" key={active} aria-live="polite">
          <span className="jr__capIc"><CurIcon width={22} height={22} /></span>
          <div><b>{cur.t}</b><small>{cur.s}</small></div>
        </div>
      </div>
    </section>
  );
}
