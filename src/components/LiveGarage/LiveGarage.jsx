import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import QrPlaceholder from "../QrPlaceholder/QrPlaceholder.jsx";
import "./LiveGarage.css";

/* ---------- demo data (all of it is a preview, not a live feed) ---------- */
const FLOORS = ["G", "B1", "B2"];
const COLS = 6;
const BAY_W = 96;
const BAY_H = 112;
const X0 = 150;
const GAP = 10;
const TOP_Y = 56;
const LANE_Y = 188;
const LANE_H = 70;
const BOT_Y = 270;
const PRICE_PER_HOUR = 25;
const HOLD_SECONDS = 600;
const CAR_COLORS = ["#d7c3c9", "#8f7a86", "#c9566f", "#e8b99f", "#6d8796", "#a98a9a", "#efe3dc", "#5d4452"];

const INITIAL = {
  G:  "oaoroaaoaora",
  B1: "aooaroaoaaro",
  B2: "oaaoaraoaoao",
};
const CODE = { a: "available", o: "occupied", r: "reserved" };

function makeBays(floor, codes) {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const row = i < COLS ? "A" : "B";
    const col = i % COLS;
    const x = X0 + col * (BAY_W + GAP);
    const y = row === "A" ? TOP_Y : BOT_Y;
    out.push({
      id: `${row}${col + 1}`,
      row, col, x, y,
      cx: x + BAY_W / 2,
      status: CODE[codes[i]],
      color: CAR_COLORS[(i * 3 + floor.length * 2) % CAR_COLORS.length],
    });
  }
  return out;
}

function routePath(b) {
  const laneY = LANE_Y + LANE_H / 2;
  const endY = b.row === "A" ? b.y + BAY_H - 28 : b.y + 28;
  return `M 34 ${laneY} L ${b.cx} ${laneY} L ${b.cx} ${endY}`;
}

function Car({ x, y, w = 44, h = 70, color, rot = 0, parked = true }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} className={parked ? "gx-car" : ""}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="14" fill={color} />
      <rect x={-w / 2 + 6} y={-h / 2 + 18} width={w - 12} height="16" rx="5" fill="rgba(30,12,20,.55)" />
      <rect x={-w / 2 + 7} y={h / 2 - 26} width={w - 14} height="11" rx="4" fill="rgba(30,12,20,.45)" />
      <rect x={-w / 2 + 5} y={-h / 2 + 3} width="9" height="5" rx="2" fill="#fff6d6" opacity=".9" />
      <rect x={w / 2 - 14} y={-h / 2 + 3} width="9" height="5" rx="2" fill="#fff6d6" opacity=".9" />
    </g>
  );
}

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function LiveGarage() {
  const { isRTL } = useLang();
  const [floor, setFloor] = useState("G");
  const [floors, setFloors] = useState(() =>
    Object.fromEntries(FLOORS.map((f) => [f, makeBays(f, INITIAL[f])]))
  );
  const [picked, setPicked] = useState(null);
  const [hours, setHours] = useState(2);
  const [step, setStep] = useState(0); // 0 find · 1 book · 2 pay · 3 park
  const [method, setMethod] = useState("vodafone");
  const [paying, setPaying] = useState(false);
  const [left, setLeft] = useState(HOLD_SECONDS);
  const timer = useRef(null);

  const L = isRTL ? {
    eyebrow: "جرّبها بنفسك",
    title: "اركن في Parky",
    accent: "قبل ما توصل.",
    description: "اختار مكان من خريطة الجراج، احجزه، ادفع، وشوف طريقك لحد الباب — نفس رحلة التطبيق بالظبط، جوه الصفحة.",
    steps: ["دوّر", "احجز", "ادفع", "اركن"],
    floor: "الدور", floorNames: { G: "الأرضي", B1: "بدروم 1", B2: "بدروم 2" },
    available: "متاح", occupied: "مشغول", reserved: "محجوز", yours: "مكانك",
    entry: "البوابة", live: "تحديث لحظي · تجريبي",
    freeHere: "مكان متاح في الدور ده",
    pickTitle: "اختار مكان متاح", pickSub: "دوس على أي مكان أخضر في الخريطة، وهنرسملك الطريق لحد مكانك.",
    spot: "المكان", duration: "مدة الركنة", hr: "ساعة", hrs: "ساعات", total: "الإجمالي", egp: "ج.م",
    book: "احجز المكان", holdNote: "هنحجزلك المكان لمدة", pay: "ادفع", method: "طريقة الدفع",
    methods: { vodafone: "فودافون كاش", insta: "إنستاباي", card: "كارت بنكي" },
    paying: "جاري الدفع…", back: "تغيير المكان",
    qrTitle: "امسح QR عند البوابة", qrSub: "العربية بتتحرك لمكانك دلوقتي", paid: "تم الدفع",
    again: "ابدأ من جديد",
    note: "ⓘ معاينة تفاعلية — الأماكن والأسعار والدفع بيانات تجريبية، والحجز الفعلي بيتم من التطبيق.",
    hold: "المكان محجوز ليك",
  } : {
    eyebrow: "TRY IT YOURSELF",
    title: "Park at Parky",
    accent: "before you arrive.",
    description: "Pick a bay on the garage map, book it, pay, and watch your route to the gate — the exact app journey, right on the page.",
    steps: ["Find", "Book", "Pay", "Park"],
    floor: "Floor", floorNames: { G: "Ground", B1: "Basement 1", B2: "Basement 2" },
    available: "Available", occupied: "Occupied", reserved: "Reserved", yours: "Yours",
    entry: "ENTRY", live: "Live updates · demo",
    freeHere: "spots free on this floor",
    pickTitle: "Pick an available spot", pickSub: "Tap any green bay on the map and we'll draw your route to it.",
    spot: "Spot", duration: "Duration", hr: "hour", hrs: "hours", total: "Total", egp: "EGP",
    book: "Reserve this spot", holdNote: "We'll hold it for", pay: "Pay", method: "Payment method",
    methods: { vodafone: "Vodafone Cash", insta: "InstaPay", card: "Bank card" },
    paying: "Processing…", back: "Change spot",
    qrTitle: "Scan the QR at the gate", qrSub: "Your car is heading to your spot", paid: "Paid",
    again: "Start over",
    note: "ⓘ Interactive preview — spots, prices and payment are demo data. Real bookings happen in the app.",
    hold: "Spot held for you",
  };

  const bays = floors[floor];
  const sel = bays.find((b) => b.id === picked) || null;
  const freeCount = bays.filter((b) => b.status === "available").length;
  const total = hours * PRICE_PER_HOUR;

  /* gentle "live" simulation — a car leaves / arrives somewhere else */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setFloors((prev) => {
        const next = { ...prev };
        const list = prev[floor].map((b) => ({ ...b }));
        const cands = list.filter((b) => b.id !== picked && b.status !== "reserved");
        if (!cands.length) return prev;
        const c = cands[Math.floor(Math.random() * cands.length)];
        c.status = c.status === "available" ? "occupied" : "available";
        next[floor] = list;
        return next;
      });
    }, 4200);
    return () => clearInterval(id);
  }, [floor, picked]);

  /* hold countdown while paying */
  useEffect(() => {
    clearInterval(timer.current);
    if (step === 2) {
      timer.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    }
    return () => clearInterval(timer.current);
  }, [step]);

  useEffect(() => {
    if (step === 2 && left === 0) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, step]);

  const reset = () => {
    setPicked(null); setStep(0); setPaying(false); setLeft(HOLD_SECONDS);
  };
  const changeFloor = (f) => { if (f !== floor) { setFloor(f); reset(); } };
  const pickBay = (b) => {
    if (step >= 2 || b.status !== "available") return;
    setPicked(b.id); setStep(1);
  };
  const doBook = () => { setLeft(HOLD_SECONDS); setStep(2); };
  const doPay = () => {
    setPaying(true);
    setTimeout(() => { setPaying(false); setStep(3); }, 1100);
  };

  const route = sel && step >= 1 ? routePath(sel) : null;
  const statusLabel = (s) => L[s];
  const stepDone = useMemo(() => step, [step]);

  return (
    <section className="gx" id="how">
      <div className="gx__intro">
        <span className="gx__eyebrow"><i />{L.eyebrow}</span>
        <h2>{L.title} <span>{L.accent}</span></h2>
        <p>{L.description}</p>
      </div>

      <div className="gx__layout" dir={isRTL ? "rtl" : "ltr"}>
        {/* ---------- map ---------- */}
        <div className="gx__map-card">
          <div className="gx__toolbar">
            <div className="gx__live"><span />{L.live}</div>
            <div className="gx__floors" role="group" aria-label={L.floor}>
              {FLOORS.map((f) => (
                <button key={f} type="button" className={floor === f ? "is-active" : ""} aria-pressed={floor === f}
                  onClick={() => changeFloor(f)} disabled={step >= 2}>
                  <b>{f}</b><small>{L.floorNames[f]}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="gx__plan" dir="ltr">
            <svg viewBox="0 0 880 440" role="group" aria-label={isRTL ? "خريطة الجراج" : "Garage map"}>
              <defs>
                <pattern id="gx-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(244,185,122,.25)" strokeWidth="2" />
                </pattern>
                <filter id="gx-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
              </defs>

              <rect x="6" y="6" width="868" height="428" rx="26" className="gx__slab" />
              <rect x="8" y={LANE_Y} width="864" height={LANE_H} className="gx__lane" />
              <line x1="60" x2="850" y1={LANE_Y + LANE_H / 2} y2={LANE_Y + LANE_H / 2} className="gx__lane-line" />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M ${230 + i * 140} ${LANE_Y + LANE_H / 2 - 6} l 10 6 l -10 6`} className="gx__arrow" />
              ))}

              {/* entry gate */}
              <g className="gx__gate">
                <rect x="14" y={LANE_Y - 4} width="10" height={LANE_H + 8} rx="3" />
                <text x="64" y={LANE_Y - 14} textAnchor="middle">{L.entry}</text>
              </g>

              {/* bays */}
              {bays.map((b) => {
                const isSel = sel?.id === b.id;
                const carY = b.row === "A" ? b.y + BAY_H / 2 : b.y + BAY_H / 2;
                const bookedByYou = isSel && step >= 2;
                return (
                  <g key={b.id}
                    className={`gx__bay gx__bay--${bookedByYou ? "yours" : b.status} ${isSel ? "is-sel" : ""}`}
                    onClick={() => pickBay(b)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickBay(b); } }}
                    role="button"
                    tabIndex={b.status === "available" && step < 2 ? 0 : -1}
                    aria-label={`${b.id} — ${bookedByYou ? L.yours : statusLabel(b.status)}`}
                    aria-pressed={isSel}
                  >
                    {isSel && <rect x={b.x - 4} y={b.y - 4} width={BAY_W + 8} height={BAY_H + 8} rx="16" className="gx__sel-glow" filter="url(#gx-glow)" />}
                    <rect x={b.x} y={b.y} width={BAY_W} height={BAY_H} rx="12" className="gx__bay-bg" />
                    {b.status === "reserved" && <rect x={b.x} y={b.y} width={BAY_W} height={BAY_H} rx="12" fill="url(#gx-hatch)" />}
                    {b.status === "occupied" && <Car x={b.cx} y={carY} color={b.color} rot={b.row === "A" ? 180 : 0} />}
                    {b.status === "available" && !bookedByYou && (
                      <g className="gx__p"><circle cx={b.cx} cy={carY} r="19" /><text x={b.cx} y={carY + 7} textAnchor="middle">P</text></g>
                    )}
                    {b.status === "reserved" && (
                      <g className="gx__lock"><rect x={b.cx - 10} y={carY - 4} width="20" height="16" rx="4" /><path d={`M ${b.cx - 6} ${carY - 4} v -5 a 6 6 0 0 1 12 0 v 5`} /></g>
                    )}
                    {bookedByYou && step === 2 && <text x={b.cx} y={carY + 7} textAnchor="middle" className="gx__yours-t">★</text>}
                    <text x={b.cx} y={b.row === "A" ? b.y + BAY_H - 7 : b.y + 15} textAnchor="middle" className="gx__bay-id">{b.id}</text>
                  </g>
                );
              })}

              {/* route */}
              {route && (
                <>
                  <path d={route} className="gx__route-under" />
                  <path d={route} className="gx__route" key={`r-${sel.id}-${floor}`} />
                </>
              )}
              {route && step === 3 && (
                <g key={`car-${sel.id}`}>
                  <g>
                    <g transform="rotate(90)"><Car x={0} y={0} w={40} h={66} color="#f4b97a" parked={false} /></g>
                    <animateMotion dur="3.2s" fill="freeze" rotate="auto" path={route} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .3 1" />
                  </g>
                </g>
              )}
            </svg>
          </div>

          <div className="gx__legend">
            <span><i className="available" />{L.available}</span>
            <span><i className="occupied" />{L.occupied}</span>
            <span><i className="reserved" />{L.reserved}</span>
            <span><i className="yours" />{L.yours}</span>
            <em><b>{freeCount}</b> {L.freeHere}</em>
          </div>
        </div>

        {/* ---------- booking panel ---------- */}
        <aside className="gx__panel" aria-live="polite">
          <ol className="gx__steps">
            {L.steps.map((s, i) => (
              <li key={s} className={i < stepDone ? "is-done" : i === stepDone ? "is-now" : ""}>
                <span>{i < stepDone ? "✓" : i + 1}</span><b>{s}</b>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="gx__body gx__body--empty" key="s0">
              <div className="gx__pulse"><span>P</span></div>
              <h3>{L.pickTitle}</h3>
              <p>{L.pickSub}</p>
            </div>
          )}

          {step === 1 && sel && (
            <div className="gx__body" key="s1">
              <div className="gx__spot"><small>{L.spot}</small><b>{floor}-{sel.id}</b><em>{L.floorNames[floor]}</em></div>
              <div className="gx__field">
                <label>{L.duration}</label>
                <div className="gx__hours" role="group">
                  {[1, 2, 3, 4].map((h) => (
                    <button key={h} type="button" className={hours === h ? "is-active" : ""} onClick={() => setHours(h)} aria-pressed={hours === h}>
                      {h}<small>{h === 1 ? L.hr : L.hrs}</small>
                    </button>
                  ))}
                </div>
              </div>
              <div className="gx__total"><span>{L.total}</span><b>{total} <small>{L.egp}</small></b></div>
              <button type="button" className="gx__cta" onClick={doBook}>{L.book}<span>↗</span></button>
              <button type="button" className="gx__link" onClick={reset}>{L.back}</button>
            </div>
          )}

          {step === 2 && sel && (
            <div className="gx__body" key="s2">
              <div className="gx__hold"><span>{L.hold} {floor}-{sel.id}</span><b dir="ltr">{fmt(left)}</b></div>
              <div className="gx__field">
                <label>{L.method}</label>
                <div className="gx__methods" role="radiogroup">
                  {Object.keys(L.methods).map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={method === m} className={method === m ? "is-active" : ""} onClick={() => setMethod(m)}>
                      <i />{L.methods[m]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="gx__total"><span>{L.total}</span><b>{total} <small>{L.egp}</small></b></div>
              <button type="button" className="gx__cta" onClick={doPay} disabled={paying}>
                {paying ? L.paying : `${L.pay} ${total} ${L.egp}`}<span>{paying ? "…" : "↗"}</span>
              </button>
              <button type="button" className="gx__link" onClick={reset} disabled={paying}>{L.back}</button>
            </div>
          )}

          {step === 3 && sel && (
            <div className="gx__body gx__body--done" key="s3">
              <div className="gx__paid">✓ {L.paid}</div>
              <div className="gx__qr"><QrPlaceholder size={132} /><span /></div>
              <h3>{L.qrTitle}</h3>
              <p>{L.qrSub} · <b dir="ltr">{floor}-{sel.id}</b></p>
              <button type="button" className="gx__link" onClick={reset}>{L.again}</button>
            </div>
          )}
        </aside>
      </div>
      <p className="gx__note">{L.note}</p>
    </section>
  );
}
